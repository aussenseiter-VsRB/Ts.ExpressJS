import 'reflect-metadata';
import { METADATA_KEYS } from '../di/tokens.js';

export interface ParamMetadata {
  type: 'param' | 'body' | 'query' | 'headers' | 'req' | 'res' | 'next' | 'ip' | 'host' | 'protocol' | 'originalUrl' | 'cookies';
  key?: string;
  index: number;
}

function createParamDecorator(type: ParamMetadata['type'], key?: string): ParameterDecorator {
  return (target: Object, propertyKey: string | symbol | undefined, parameterIndex: number) => {
    const params = Reflect.getMetadata(METADATA_KEYS.PARAM_TYPES, target, propertyKey!) || [];
    params.push({ type, key, index: parameterIndex });
    Reflect.defineMetadata(METADATA_KEYS.PARAM_TYPES, params, target, propertyKey!);
  };
}

export const Param = (key?: string) => createParamDecorator('param', key);
export const Body = () => createParamDecorator('body');
export const Query = () => createParamDecorator('query');
export const Headers = () => createParamDecorator('headers');
export const Req = () => createParamDecorator('req');
export const Res = () => createParamDecorator('res');
export const Next = () => createParamDecorator('next');
export const Ip = () => createParamDecorator('ip');
export const Host = () => createParamDecorator('host');
export const Protocol = () => createParamDecorator('protocol');
export const OriginalUrl = () => createParamDecorator('originalUrl');
export const Cookies = () => createParamDecorator('cookies');

export function getParamMetadata(target: any, propertyKey: string | symbol): ParamMetadata[] {
  return Reflect.getMetadata(METADATA_KEYS.PARAM_TYPES, target, propertyKey) || [];
}