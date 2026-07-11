import 'reflect-metadata';
import { METADATA_KEYS } from '../di/tokens.js';
import type { NestInterceptor } from '../interfaces.js';

export function UseInterceptors(...interceptors: (Function | NestInterceptor)[]): MethodDecorator & ClassDecorator {
  return (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) => {
    if (propertyKey && descriptor) {
      const existing = Reflect.getMetadata(METADATA_KEYS.INTERCEPTORS, target, propertyKey) || [];
      Reflect.defineMetadata(METADATA_KEYS.INTERCEPTORS, [...existing, ...interceptors], target, propertyKey);
    } else {
      const existing = Reflect.getMetadata(METADATA_KEYS.INTERCEPTORS, target) || [];
      Reflect.defineMetadata(METADATA_KEYS.INTERCEPTORS, [...existing, ...interceptors], target);
    }
  };
}

export function getInterceptors(target: any, propertyKey?: string | symbol): (Function | NestInterceptor)[] {
  if (propertyKey) {
    return Reflect.getMetadata(METADATA_KEYS.INTERCEPTORS, target, propertyKey) || [];
  }
  return Reflect.getMetadata(METADATA_KEYS.INTERCEPTORS, target) || [];
}