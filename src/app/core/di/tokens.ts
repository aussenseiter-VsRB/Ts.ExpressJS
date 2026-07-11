export const METADATA_KEYS = {
  MODULE: Symbol('module:metadata'),
  MODULE_IMPORTS: Symbol('module:imports'),
  MODULE_CONTROLLERS: Symbol('module:controllers'),
  MODULE_PROVIDERS: Symbol('module:providers'),
  MODULE_EXPORTS: Symbol('module:exports'),
  
  CONTROLLER: Symbol('controller:metadata'),
  CONTROLLER_PATH: Symbol('controller:path'),
  
  INJECTABLE: Symbol('injectable:metadata'),
  INJECTABLE_PARAMS: Symbol('injectable:params'),
  PROVIDED_IN: Symbol('injectable:providedIn'),
  INJECT_TOKENS: Symbol('inject:tokens'),
  
  ROUTE_METHOD: Symbol('route:method'),
  PARAM_TYPES: Symbol('param:types'),
  
  GUARDS: Symbol('guards'),
  INTERCEPTORS: Symbol('interceptors'),
  PIPES: Symbol('pipes'),
  FILTERS: Symbol('filters'),
} as const;

export interface InjectionToken<T> extends Symbol {
  __type?: T;
}

export function createInjectionToken<T>(name: string): InjectionToken<T> {
  return Symbol(name) as InjectionToken<T>;
}

export interface Provider<T = any> {
  provide: InjectionToken<T> | Function;
  useClass?: Function;
  useValue?: T;
  useFactory?: (...args: any[]) => T | Promise<T>;
  inject?: (InjectionToken<any> | Function)[];
}

export interface ModuleWithProviders<T = any> {
  module: Function;
  providers?: Provider[];
}