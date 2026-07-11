import 'reflect-metadata';
import { METADATA_KEYS } from '../di/tokens.js';
import type { ExceptionFilter } from '../interfaces.js';

export function UseFilters(...filters: (Function | ExceptionFilter)[]): MethodDecorator & ClassDecorator {
  return (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) => {
    if (propertyKey && descriptor) {
      const existing = Reflect.getMetadata(METADATA_KEYS.FILTERS, target, propertyKey) || [];
      Reflect.defineMetadata(METADATA_KEYS.FILTERS, [...existing, ...filters], target, propertyKey);
    } else {
      const existing = Reflect.getMetadata(METADATA_KEYS.FILTERS, target) || [];
      Reflect.defineMetadata(METADATA_KEYS.FILTERS, [...existing, ...filters], target);
    }
  };
}

export function getFilters(target: any, propertyKey?: string | symbol): (Function | ExceptionFilter)[] {
  if (propertyKey) {
    return Reflect.getMetadata(METADATA_KEYS.FILTERS, target, propertyKey) || [];
  }
  return Reflect.getMetadata(METADATA_KEYS.FILTERS, target) || [];
}