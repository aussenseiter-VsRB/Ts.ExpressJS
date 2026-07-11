import 'reflect-metadata';
import { Provider, InjectionToken, METADATA_KEYS } from './tokens.js';
import { getInjectableParams, isInjectable } from '../decorators/injectable.decorator.js';
import { getInjectTokens } from '../decorators/inject.decorator.js';

export class Container {
  private providers = new Map<InjectionToken<any> | Function, Provider>();
  private instances = new Map<InjectionToken<any> | Function, any>();
  private resolving = new Set<InjectionToken<any> | Function>();
  
  register(provider: Provider): void {
    this.providers.set(provider.provide, provider);
  }
  
  registerAll(providers: Provider[]): void {
    for (const provider of providers) {
      this.register(provider);
    }
  }
  
  resolve<T>(token: InjectionToken<T> | Function): T {
    if (this.instances.has(token)) {
      return this.instances.get(token);
    }
    
    if (this.resolving.has(token)) {
      throw new Error(`Circular dependency detected for ${String(token)}`);
    }
    
    this.resolving.add(token);
    
    try {
      const instance = this.createInstance(token);
      this.instances.set(token, instance);
      return instance;
    } finally {
      this.resolving.delete(token);
    }
  }
  
  private createInstance(token: InjectionToken<any> | Function): any {
    const provider = this.providers.get(token);
    
    if (!provider) {
      if (typeof token === 'function' && isInjectable(token)) {
        return this.instantiateClass(token);
      }
      throw new Error(`No provider found for ${String(token)}`);
    }
    
    if ('useValue' in provider) {
      return provider.useValue;
    }
    
    if ('useFactory' in provider && provider.useFactory) {
      const deps = (provider.inject || []).map(t => this.resolve(t));
      return provider.useFactory(...deps);
    }

    if ('useClass' in provider && provider.useClass) {
      return this.instantiateClass(provider.useClass);
    }

    throw new Error(`Invalid provider configuration for ${String(token)}`);
  }

  private instantiateClass(target: Function): any {
    const paramTypes = getInjectableParams(target);
    const injectTokens = getInjectTokens(target);

    const args = paramTypes.map((paramType: any, index: number) => {
      const token = injectTokens[index] || paramType;
      return this.resolve(token);
    });

    return new (target as new (...args: any[]) => any)(...args);
  }
  
  has(token: InjectionToken<any> | Function): boolean {
    return this.providers.has(token) || this.instances.has(token);
  }
  
  get<T>(token: InjectionToken<T> | Function): T {
    return this.resolve(token);
  }
  
  clear(): void {
    this.providers.clear();
    this.instances.clear();
    this.resolving.clear();
  }
}

export const container = new Container();