import 'reflect-metadata';

export const PUBLIC_KEY = Symbol('isPublic');

export function Public(): MethodDecorator & ClassDecorator {
  return (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) => {
    if (propertyKey && descriptor) {
      Reflect.defineMetadata(PUBLIC_KEY, true, target, propertyKey);
    } else {
      Reflect.defineMetadata(PUBLIC_KEY, true, target);
    }
  };
}

export function isPublic(target: any, propertyKey?: string | symbol): boolean {
  if (propertyKey) {
    return Reflect.getMetadata(PUBLIC_KEY, target, propertyKey) === true;
  }
  return Reflect.getMetadata(PUBLIC_KEY, target) === true;
}
