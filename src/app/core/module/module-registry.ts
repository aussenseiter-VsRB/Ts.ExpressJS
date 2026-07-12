import 'reflect-metadata';
import { container } from '../di/container.js';
import { METADATA_KEYS } from '../di/tokens.js';
import { getModuleImports, getModuleControllers, getModuleProviders, getModuleExports } from '../decorators/module.decorator.js';
import { getControllerPath } from '../decorators/controller.decorator.js';
import { getAllRoutes, type HttpMethod } from '../decorators/method.decorators.js';
import { isInjectable } from '../decorators/injectable.decorator.js';
import { getParamMetadata, type ParamMetadata } from '../decorators/param.decorators.js';
import { getGuards } from '../decorators/guards.decorator.js';
import { getInterceptors } from '../decorators/interceptors.decorator.js';
import { getPipes } from '../decorators/pipes.decorator.js';
import { getFilters } from '../decorators/filters.decorator.js';
import { InjectionToken } from '../di/tokens.js';
import { getCurrentUserIndex, CURRENT_USER_KEY } from '#shared/decorators/current-user.decorator.js';
import type { Router } from 'express';
import type { ExecutionContext, ArgumentsHost, CanActivate, NestInterceptor, PipeTransform, ExceptionFilter, CallHandler } from '../interfaces.js';

export interface ModuleInstance {
  module: any;
  providers: Map<InjectionToken<any>, any>;
  controllers: Map<any, any>;
}

function createExecutionContext(req: any, res: any, controllerClass: any, handler: Function): ExecutionContext {
  return {
    getRequest: () => req,
    getResponse: () => res,
    getType: () => 'http' as const,
    switchToHttp: () => ({
      getRequest: () => req,
      getResponse: () => res,
    }),
    getClass: () => controllerClass,
    getHandler: () => handler,
  };
}

function createArgumentsHost(req: any, res: any): ArgumentsHost {
  return {
    getRequest: () => req,
    getResponse: () => res,
    getType: () => 'http' as const,
    switchToHttp: () => ({
      getRequest: () => req,
      getResponse: () => res,
    }),
  };
}

function resolveInstance(clsOrInstance: any): any {
  if (typeof clsOrInstance === 'function') {
    const deps = Reflect.getMetadata('design:paramtypes', clsOrInstance) || [];
    const resolved = deps.map((dep: any) => {
      if (typeof dep === 'function' && isInjectable(dep) && container.has(dep)) {
        return container.resolve(dep);
      }
      return dep;
    });
    return new clsOrInstance(...resolved);
  }
  return clsOrInstance;
}

export class ModuleRegistry {
  private modules = new Map<any, ModuleInstance>();
  private router: Router;
  private app: any;

  constructor(router: Router, app: any) {
    this.router = router;
    this.app = app;
  }

  async registerModule(moduleClass: any, parentModule?: any, basePath: string = ''): Promise<void> {
    if (this.modules.has(moduleClass)) {
      return;
    }

    const routePrefix = moduleClass.routePrefix || '';
    const moduleBasePath = routePrefix ? `${basePath}/${routePrefix}`.replace(/\/+/g, '/') : basePath;

    const imports = getModuleImports(moduleClass) || [];
    for (const importedModule of imports) {
      await this.registerModule(importedModule, moduleClass, moduleBasePath);
    }

    const providers = getModuleProviders(moduleClass) || [];
    for (const provider of providers) {
      await this.registerProvider(provider, moduleClass);
    }

    const exports = getModuleExports(moduleClass) || [];
    const exportsMap = new Map<InjectionToken<any>, any>();

    const controllers = getModuleControllers(moduleClass) || [];
    const controllerInstances = new Map<any, any>();

    for (const controllerClass of controllers) {
      const instance = await this.createControllerInstance(controllerClass);
      controllerInstances.set(controllerClass, instance);
      this.registerControllerRoutes(controllerClass, instance, moduleBasePath);
    }

    for (const exported of exports) {
      if (isInjectable(exported)) {
        const paramTypes = Reflect.getMetadata('design:paramtypes', exported) || [];
        if (paramTypes.length > 0) {
          const token = paramTypes[0];
          if (token && container.has(token)) {
            exportsMap.set(token, container.resolve(token));
          }
        }
      }
    }

    const moduleInstance = new moduleClass();
    this.modules.set(moduleClass, {
      module: moduleInstance,
      providers: exportsMap,
      controllers: controllerInstances,
    });

    if (typeof moduleInstance.onModuleInit === 'function') {
      await moduleInstance.onModuleInit();
    }
  }

  private async registerProvider(provider: any, moduleClass: any): Promise<void> {
    if (typeof provider === 'function') {
      if (!isInjectable(provider)) {
        return;
      }

      const paramTypes = Reflect.getMetadata('design:paramtypes', provider) || [];
      const resolvedDeps = paramTypes
        .map((dep: any) => {
          if (typeof dep === 'function' && isInjectable(dep) && container.has(dep)) {
            return container.resolve(dep);
          }
          return undefined;
        })
        .filter((d: any) => d !== undefined);

      const instance = new provider(...resolvedDeps);
      const token = provider;
      container.register({ provide: token, useValue: instance });

    } else if (provider && typeof provider === 'object' && 'provide' in provider) {
      if ('useValue' in provider) {
        container.register(provider);
      } else if ('useFactory' in provider) {
        const deps = (provider.inject || []).map((t: InjectionToken<any>) => container.resolve(t));
        const instance = provider.useFactory(...deps);
        container.register({ provide: provider.provide, useValue: instance });
      } else if ('useClass' in provider) {
        const deps = Reflect.getMetadata('design:paramtypes', provider.useClass) || [];
        const resolvedDeps = deps.map((dep: any) => {
          if (typeof dep === 'function' && isInjectable(dep) && container.has(dep)) {
            return container.resolve(dep);
          }
          return undefined;
        });
        const instance = new provider.useClass(...resolvedDeps);
        container.register({ provide: provider.provide, useValue: instance });
      }
    }
  }

  private async createControllerInstance(controllerClass: any): Promise<any> {
    const paramTypes = Reflect.getMetadata('design:paramtypes', controllerClass) || [];
    const deps = paramTypes.map((token: any) => {
      if (typeof token === 'function' && isInjectable(token) && container.has(token)) {
        return container.resolve(token);
      }
      return undefined;
    });

    return new controllerClass(...deps);
  }

  private registerControllerRoutes(controllerClass: any, instance: any, moduleBasePath: string): void {
    const prefix = getControllerPath(controllerClass);
    const routes = getAllRoutes(controllerClass);

    for (const route of routes) {
      const fullPath = `${moduleBasePath}${prefix}${route.path}`.replace(/\/+/g, '/') || '/';
      const method = route.method.toLowerCase();

      const handler = this.createRouteHandler(instance, controllerClass, route.methodName);
      (this.router as any)[method](fullPath, handler);
    }
  }

  private extractArgs(paramMetadata: ParamMetadata[], req: any, res: any, next: any, instance: any, methodName: string | symbol): any[] {
    const args: any[] = new Array(paramMetadata.length);
    for (const param of paramMetadata) {
      switch (param.type) {
        case 'param':    args[param.index] = req.params[param.key!]; break;
        case 'body':     args[param.index] = req.body; break;
        case 'query':    args[param.index] = req.query; break;
        case 'headers':  args[param.index] = req.headers; break;
        case 'req':      args[param.index] = req; break;
        case 'res':      args[param.index] = res; break;
        case 'next':     args[param.index] = next; break;
        case 'ip':       args[param.index] = req.ip; break;
        case 'host':     args[param.index] = req.hostname; break;
        case 'protocol': args[param.index] = req.protocol; break;
        case 'originalUrl': args[param.index] = req.originalUrl; break;
        case 'cookies':  args[param.index] = req.cookies; break;
      }
    }
    const currentUserIndex = getCurrentUserIndex(instance, methodName);
    if (currentUserIndex !== undefined) {
      args[currentUserIndex] = req.user;
    }
    return args;
  }

  private async runPipes(pipes: (Function | PipeTransform)[], value: any, metadata: { type: 'body' | 'query' | 'param' | 'custom'; metatype?: Function; data?: string }): Promise<any> {
    let result = value;
    for (const pipeOrClass of pipes) {
      const pipe: PipeTransform = resolveInstance(pipeOrClass);
      result = await pipe.transform(result, metadata);
    }
    return result;
  }

  private async runGuards(guards: (Function | CanActivate)[], context: ExecutionContext): Promise<boolean> {
    for (const guardOrClass of guards) {
      const guard: CanActivate = resolveInstance(guardOrClass);
      const result = guard.canActivate(context);
      if (result === false) {
        return false;
      }
    }
    return true;
  }

  private runInterceptors(interceptors: (Function | NestInterceptor)[], context: ExecutionContext, next: CallHandler): Promise<any> {
    let interceptorChain: CallHandler = next;

    for (let i = interceptors.length - 1; i >= 0; i--) {
      const interceptor: NestInterceptor = resolveInstance(interceptors[i]);
      const prevHandler = interceptorChain;
      interceptorChain = {
        handle: () => interceptor.intercept(context, prevHandler),
      };
    }

    return interceptorChain.handle();
  }

  private async runFilters(filters: (Function | ExceptionFilter)[], error: any, host: ArgumentsHost): Promise<void> {
    for (const filterOrClass of filters) {
      const filter: ExceptionFilter = resolveInstance(filterOrClass);
      filter.catch(error, host);
    }
  }

  private createRouteHandler(instance: any, controllerClass: any, methodName: string | symbol): any {
    const paramMetadata = getParamMetadata(controllerClass.prototype, methodName);
    const classGuards = getGuards(controllerClass);
    const methodGuards = getGuards(controllerClass.prototype, methodName);
    const classInterceptors = getInterceptors(controllerClass);
    const methodInterceptors = getInterceptors(controllerClass.prototype, methodName);
    const classPipes = getPipes(controllerClass);
    const methodPipes = getPipes(controllerClass.prototype, methodName);
    const classFilters = getFilters(controllerClass);
    const methodFilters = getFilters(controllerClass.prototype, methodName);

    const allGuards = [...classGuards, ...methodGuards];
    const allInterceptors = [...classInterceptors, ...methodInterceptors];
    const allPipes = [...classPipes, ...methodPipes];
    const allFilters = [...classFilters, ...methodFilters];

    const handlerFn = instance[methodName];

    return async (req: any, res: any, next: any) => {
      const host = createArgumentsHost(req, res);
      const context = createExecutionContext(req, res, controllerClass, handlerFn);

      try {
        if (allGuards.length > 0) {
          const allowed = await this.runGuards(allGuards, context);
          if (!allowed) {
            if (!res.headersSent) {
              res.status(403).json({ statusCode: 403, message: 'Forbidden', error: 'Forbidden', timestamp: new Date().toISOString(), path: req.url });
            }
            return;
          }
        }

        let args = this.extractArgs(paramMetadata, req, res, next, instance, methodName);

        if (allPipes.length > 0) {
          for (let i = 0; i < paramMetadata.length; i++) {
            const param = paramMetadata[i];
            const pipeMetadata: { type: 'body' | 'query' | 'param' | 'custom'; data?: string } = {
              type: param.type === 'headers' || param.type === 'req' || param.type === 'res' || param.type === 'next' || param.type === 'ip' || param.type === 'host' || param.type === 'protocol' || param.type === 'originalUrl' || param.type === 'cookies' ? 'custom' : (param.type as any),
              data: param.key,
            };
            args[i] = await this.runPipes(allPipes, args[i], pipeMetadata);
          }
        }

        const callHandler: CallHandler = {
          handle: async () => await handlerFn.bind(instance)(...args),
        };

        let result: any;
        if (allInterceptors.length > 0) {
          result = await this.runInterceptors(allInterceptors, context, callHandler);
        } else {
          result = await callHandler.handle();
        }

        if (!res.headersSent) {
          res.json(result);
        }
      } catch (error) {
        if (allFilters.length > 0) {
          await this.runFilters(allFilters, error, host);
          if (!res.headersSent) {
            res.status(500).json({ statusCode: 500, message: 'Unhandled filter error', timestamp: new Date().toISOString(), path: req.url });
          }
        } else {
          next(error);
        }
      }
    };
  }

  async destroy(): Promise<void> {
    for (const [, moduleInstance] of this.modules) {
      if (typeof moduleInstance.module.onModuleDestroy === 'function') {
        await moduleInstance.module.onModuleDestroy();
      }
    }
  }

  getModules(): Map<any, ModuleInstance> {
    return this.modules;
  }
}

let globalRegistry: ModuleRegistry | null = null;

export function createModuleRegistry(router: Router, app: any): ModuleRegistry {
  globalRegistry = new ModuleRegistry(router, app);
  return globalRegistry;
}

export function getModuleRegistry(): ModuleRegistry | null {
  return globalRegistry;
}