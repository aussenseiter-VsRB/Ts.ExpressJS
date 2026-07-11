import 'reflect-metadata';
import { METADATA_KEYS } from '../di/tokens.js';
import type { CanActivate } from '../interfaces.js';

export function UseGuards(...guards: (Function | CanActivate)[]): MethodDecorator & ClassDecorator {
  return (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) => {
    if (propertyKey && descriptor) {
      const existing = Reflect.getMetadata(METADATA_KEYS.GUARDS, target, propertyKey) || [];
      Reflect.defineMetadata(METADATA_KEYS.GUARDS, [...existing, ...guards], target, propertyKey);
    } else {
      const existing = Reflect.getMetadata(METADATA_KEYS.GUARDS, target) || [];
      Reflect.defineMetadata(METADATA_KEYS.GUARDS, [...existing, ...guards], target);
    }
  };
}

export function getGuards(target: any, propertyKey?: string | symbol): (Function | CanActivate)[] {
  if (propertyKey) {
    return Reflect.getMetadata(METADATA_KEYS.GUARDS, target, propertyKey) || [];
  }
  return Reflect.getMetadata(METADATA_KEYS.GUARDS, target) || [];
}