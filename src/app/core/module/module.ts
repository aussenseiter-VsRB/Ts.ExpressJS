import 'reflect-metadata';

export interface OnModuleInit {
  onModuleInit(): Promise<void> | void;
}

export interface OnModuleDestroy {
  onModuleDestroy(): Promise<void> | void;
}

export interface OnApplicationBootstrap {
  onApplicationBootstrap(): Promise<void> | void;
}

export interface OnApplicationShutdown {
  onApplicationShutdown(): Promise<void> | void;
}

export abstract class Module implements OnModuleInit, OnModuleDestroy, OnApplicationBootstrap, OnApplicationShutdown {
  async onModuleInit(): Promise<void> {}
  async onModuleDestroy(): Promise<void> {}
  async onApplicationBootstrap(): Promise<void> {}
  async onApplicationShutdown(): Promise<void> {}
}

export interface ModuleMetadata {
  imports?: any[];
  controllers?: any[];
  providers?: any[];
  exports?: any[];
}

export function isLifecycleHook(obj: any, hook: string): boolean {
  return obj && typeof obj[hook] === 'function';
}