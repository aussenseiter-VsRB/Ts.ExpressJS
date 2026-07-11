import 'reflect-metadata';
import { METADATA_KEYS } from '../di/tokens.js';

export interface ControllerMetadata {
  path: string;
}

export function Controller(path: string = '/'): ClassDecorator {
  return (target: Function) => {
    Reflect.defineMetadata(METADATA_KEYS.CONTROLLER, { path }, target);
    Reflect.defineMetadata(METADATA_KEYS.CONTROLLER_PATH, path, target);
  };
}

export function getControllerMetadata(target: Function): ControllerMetadata | undefined {
  return Reflect.getMetadata(METADATA_KEYS.CONTROLLER, target);
}

export function getControllerPath(target: Function): string {
  return Reflect.getMetadata(METADATA_KEYS.CONTROLLER_PATH, target) || '/';
}

export function isController(target: Function): boolean {
  return Reflect.hasMetadata(METADATA_KEYS.CONTROLLER, target);
}