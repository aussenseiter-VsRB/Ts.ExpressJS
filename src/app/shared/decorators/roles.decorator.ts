import 'reflect-metadata';
import { METADATA_KEYS } from '#core/di/tokens.js';

export const ROLES_KEY = Symbol('roles');

export function Roles(...roles: string[]): MethodDecorator & ClassDecorator {
  return (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) => {
    if (propertyKey && descriptor) {
      Reflect.defineMetadata(ROLES_KEY, roles, target, propertyKey);
    } else {
      Reflect.defineMetadata(ROLES_KEY, roles, target);
    }
  };
}

export function getRoles(target: any, propertyKey?: string | symbol): string[] {
  if (propertyKey) {
    return Reflect.getMetadata(ROLES_KEY, target, propertyKey) || [];
  }
  return Reflect.getMetadata(ROLES_KEY, target) || [];
}
