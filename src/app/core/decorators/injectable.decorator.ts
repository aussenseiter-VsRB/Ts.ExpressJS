import 'reflect-metadata';
import { METADATA_KEYS } from '../di/tokens.js';

export interface InjectableOptions {
  providedIn?: 'root' | any;
}

export function Injectable(options?: InjectableOptions): ClassDecorator {
  return (target: Function) => {
    Reflect.defineMetadata(METADATA_KEYS.INJECTABLE, true, target);

    if (options?.providedIn) {
      Reflect.defineMetadata(METADATA_KEYS.PROVIDED_IN, options.providedIn, target);
    }

    const paramTypes = Reflect.getMetadata('design:paramtypes', target) || [];
    Reflect.defineMetadata(METADATA_KEYS.INJECTABLE_PARAMS, paramTypes, target);
  };
}

export function isInjectable(target: Function): boolean {
  return Reflect.hasMetadata(METADATA_KEYS.INJECTABLE, target);
}

export function getInjectableParams(target: Function): any[] {
  return Reflect.getMetadata(METADATA_KEYS.INJECTABLE_PARAMS, target) || [];
}

export function getProvidedIn(target: Function): any {
  return Reflect.getMetadata(METADATA_KEYS.PROVIDED_IN, target);
}