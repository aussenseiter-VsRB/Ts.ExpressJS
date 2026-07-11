import 'reflect-metadata';
import { METADATA_KEYS, InjectionToken } from '../di/tokens.js';

export function Inject(token: InjectionToken<any> | Function): ParameterDecorator {
  return (target: Object, _propertyKey: string | symbol | undefined, parameterIndex: number) => {
    const existing = Reflect.getMetadata(METADATA_KEYS.INJECT_TOKENS, target) || {};
    existing[parameterIndex] = token;
    Reflect.defineMetadata(METADATA_KEYS.INJECT_TOKENS, existing, target);
  };
}

export function getInjectTokens(target: Function): Record<number, InjectionToken<any> | Function> {
  return Reflect.getMetadata(METADATA_KEYS.INJECT_TOKENS, target) || {};
}