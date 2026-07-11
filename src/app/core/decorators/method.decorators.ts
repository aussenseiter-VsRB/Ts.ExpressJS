import 'reflect-metadata';
import { METADATA_KEYS } from '../di/tokens.js';

export type HttpMethod = 'get' | 'post' | 'put' | 'delete' | 'patch' | 'options' | 'head';

export interface RouteMetadata {
  method: HttpMethod;
  path: string;
  methodName: string | symbol;
}

function createMethodDecorator(method: HttpMethod) {
  return (path: string = ''): MethodDecorator => {
    return (target: any, propertyKey: string | symbol, descriptor: PropertyDescriptor) => {
      const routes = Reflect.getMetadata(METADATA_KEYS.ROUTE_METHOD, target.constructor) || [];
      routes.push({
        method,
        path,
        methodName: propertyKey,
      });
      Reflect.defineMetadata(METADATA_KEYS.ROUTE_METHOD, routes, target.constructor);
      return descriptor;
    };
  };
}

export const Get = createMethodDecorator('get');
export const Post = createMethodDecorator('post');
export const Put = createMethodDecorator('put');
export const Delete = createMethodDecorator('delete');
export const Patch = createMethodDecorator('patch');
export const Options = createMethodDecorator('options');
export const Head = createMethodDecorator('head');

export function getControllerRoutes(target: any): RouteMetadata[] {
  return Reflect.getMetadata(METADATA_KEYS.ROUTE_METHOD, target) || [];
}

export function getAllRoutes(target: any): RouteMetadata[] {
  const ownRoutes = getControllerRoutes(target);
  const parentRoutes = Object.getPrototypeOf(target) 
    ? getAllRoutes(Object.getPrototypeOf(target))
    : [];
  return [...parentRoutes, ...ownRoutes];
}