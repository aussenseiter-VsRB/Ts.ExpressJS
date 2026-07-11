import 'reflect-metadata';
import { METADATA_KEYS, InjectionToken } from '../di/tokens.js';

export interface ModuleMetadata {
  imports?: any[];
  controllers?: any[];
  providers?: any[];
  exports?: any[];
}

export function Module(metadata: ModuleMetadata): ClassDecorator {
  return (target: Function) => {
    Reflect.defineMetadata(METADATA_KEYS.MODULE, metadata, target);
    
    if (metadata.imports) {
      Reflect.defineMetadata(METADATA_KEYS.MODULE_IMPORTS, metadata.imports, target);
    }
    if (metadata.controllers) {
      Reflect.defineMetadata(METADATA_KEYS.MODULE_CONTROLLERS, metadata.controllers, target);
    }
    if (metadata.providers) {
      Reflect.defineMetadata(METADATA_KEYS.MODULE_PROVIDERS, metadata.providers, target);
    }
    if (metadata.exports) {
      Reflect.defineMetadata(METADATA_KEYS.MODULE_EXPORTS, metadata.exports, target);
    }
  };
}

export function getModuleMetadata(target: Function): ModuleMetadata | undefined {
  return Reflect.getMetadata(METADATA_KEYS.MODULE, target);
}

export function getModuleImports(target: Function): any[] {
  return Reflect.getMetadata(METADATA_KEYS.MODULE_IMPORTS, target) || [];
}

export function getModuleControllers(target: Function): any[] {
  return Reflect.getMetadata(METADATA_KEYS.MODULE_CONTROLLERS, target) || [];
}

export function getModuleProviders(target: Function): any[] {
  return Reflect.getMetadata(METADATA_KEYS.MODULE_PROVIDERS, target) || [];
}

export function getModuleExports(target: Function): any[] {
  return Reflect.getMetadata(METADATA_KEYS.MODULE_EXPORTS, target) || [];
}