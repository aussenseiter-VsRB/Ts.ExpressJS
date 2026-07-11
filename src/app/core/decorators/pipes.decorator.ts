import 'reflect-metadata';
import { METADATA_KEYS } from '../di/tokens.js';
import type { PipeTransform } from '../interfaces.js';

export function UsePipes(...pipes: (Function | PipeTransform)[]): MethodDecorator & ClassDecorator {
  return (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) => {
    if (propertyKey && descriptor) {
      const existing = Reflect.getMetadata(METADATA_KEYS.PIPES, target, propertyKey) || [];
      Reflect.defineMetadata(METADATA_KEYS.PIPES, [...existing, ...pipes], target, propertyKey);
    } else {
      const existing = Reflect.getMetadata(METADATA_KEYS.PIPES, target) || [];
      Reflect.defineMetadata(METADATA_KEYS.PIPES, [...existing, ...pipes], target);
    }
  };
}

export function getPipes(target: any, propertyKey?: string | symbol): (Function | PipeTransform)[] {
  if (propertyKey) {
    return Reflect.getMetadata(METADATA_KEYS.PIPES, target, propertyKey) || [];
  }
  return Reflect.getMetadata(METADATA_KEYS.PIPES, target) || [];
}