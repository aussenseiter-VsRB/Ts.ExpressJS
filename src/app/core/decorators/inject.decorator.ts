import 'reflect-metadata';
import { METADATA_KEYS, InjectionToken } from '../di/tokens.js';

export function Inject(token: InjectionToken<any>): ParameterDecorator {
  return (target: Object, propertyKey: string | symbol | undefined, parameterIndex: number) => {
    const existing = Reflect.getMetadata(METADATA_KEYS.INJECT, target, propertyKey!) || {};
    existing[parameterIndex] = token;
    Reflect.defineMetadata(METADATA_KEYS.INJECT, existing, target, propertyKey!);
  };
}

export function getInjectTokens(target: any, propertyKey: string | symbol): Map<number, InjectionToken<any>> {
  const metadata = Reflect.getMetadata(METADATA_KEYS.INJECT, target, propertyKey) || {};
  const map = new Map<number, InjectionToken<any>>();
  for (const [index, token] of Object.entries(metadata)) {
    map.set(parseInt(index), token);
  }
  return map;
}