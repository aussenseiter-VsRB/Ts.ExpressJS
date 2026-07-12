import 'reflect-metadata';
import { METADATA_KEYS } from '#core/di/tokens.js';

export const CURRENT_USER_KEY = Symbol('currentUser');

export function CurrentUser(): ParameterDecorator {
  return (target: Object, propertyKey: string | symbol | undefined, parameterIndex: number) => {
    Reflect.defineMetadata(CURRENT_USER_KEY, parameterIndex, target, propertyKey!);
  };
}

export function getCurrentUserIndex(target: any, propertyKey: string | symbol): number | undefined {
  return Reflect.getMetadata(CURRENT_USER_KEY, target, propertyKey);
}
