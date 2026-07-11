import 'reflect-metadata';
import { container } from '../di/container.js';
import { getModuleImports, getModuleControllers, getModuleProviders, getModuleExports } from '../decorators/module.decorator.js';
import { getControllerPath } from '../decorators/controller.decorator.js';
import { getAllRoutes } from '../decorators/method.decorators.js';
import { isInjectable } from '../decorators/injectable.decorator.js';
import { getInjectTokens } from '../decorators/inject.decorator.js';
import { getParamMetadata } from '../decorators/param.decorators.js';
import { InjectionToken } from '../di/tokens.js';
import type { Router } from 'express';

export interface ModuleInstance {
  module: any;
  providers: Map<InjectionToken<any>, any>;
  controllers: Map<any, any>;
}

export class ModuleRegistry {
  private modules = new Map<any, ModuleInstance>();
  private router: Router;
  private app: any;
  
  constructor(router: Router, app: any) {
    this.router = router;
    this.app = app;
  }
  
  async registerModule(moduleClass: any, parentModule?: any): Promise<void> {
    if (this.modules.has(moduleClass)) {
      return;
    }
    
    const imports = getModuleImports(moduleClass) || [];
    for (const importedModule of imports) {
      await this.registerModule(importedModule, moduleClass);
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
      this.registerControllerRoutes(controllerClass, instance);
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
      const resolvedDeps = paramTypes.map((dep: any) => {
        if (typeof dep === 'function' && isInjectable(dep)) {
          const depToken = dep;
          if (container.has(depToken)) {
            return container.resolve(depToken);
          }
        }
        return dep;
      });
      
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
          if (typeof dep === 'function' && isInjectable(dep)) {
            return container.resolve(dep);
          }
          return dep;
        });
        const instance = new provider.useClass(...resolvedDeps);
        container.register({ provide: provider.provide, useValue: instance });
      }
    }
  }
  
  private async createControllerInstance(controllerClass: any): Promise<any> {
    const paramTypes = Reflect.getMetadata('design:paramtypes', controllerClass) || [];
    const deps = paramTypes.map((token: any) => {
      if (typeof token === 'function' && isInjectable(token)) {
        if (container.has(token)) {
          return container.resolve(token);
        }
      }
      return token;
    });
    
    return new controllerClass(...deps);
  }
  
  private registerControllerRoutes(controllerClass: any, instance: any): void {
    const prefix = getControllerPath(controllerClass);
    const routes = getAllRoutes(controllerClass);
    
    for (const route of routes) {
      const fullPath = `${prefix}${route.path}`.replace(/\/+/g, '/');
      const method = route.method.toLowerCase();
      
      const handler = this.createRouteHandler(instance, controllerClass, route.methodName);
      (this.router as any)[method](fullPath, handler);
    }
  }
  
  private createRouteHandler(instance: any, controllerClass: any, methodName: string | symbol): any {
    return async (req: any, res: any, next: any) => {
      try {
        const paramMetadata = getParamMetadata(controllerClass.prototype, methodName);
        
        const args: any[] = new Array(paramMetadata.length);
        for (const param of paramMetadata) {
          switch (param.type) {
            case 'param':
              args[param.index] = req.params[param.key!];
              break;
            case 'body':
              args[param.index] = req.body;
              break;
            case 'query':
              args[param.index] = req.query;
              break;
            case 'headers':
              args[param.index] = req.headers;
              break;
            case 'req':
              args[param.index] = req;
              break;
            case 'res':
              args[param.index] = res;
              break;
            case 'next':
              args[param.index] = next;
              break;
            case 'ip':
              args[param.index] = req.ip;
              break;
            case 'host':
              args[param.index] = req.hostname;
              break;
            case 'protocol':
              args[param.index] = req.protocol;
              break;
            case 'originalUrl':
              args[param.index] = req.originalUrl;
              break;
            case 'cookies':
              args[param.index] = req.cookies;
              break;
          }
        }
        
        const result = await instance[methodName](...args);
        
        if (!res.headersSent) {
          res.json(result);
        }
      } catch (error) {
        next(error);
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