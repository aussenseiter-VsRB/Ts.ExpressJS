import type { PipeTransform, ArgumentMetadata } from '#core/interfaces.js';

export class ParseIntPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const parsed = Number(value);
    if (Number.isNaN(parsed)) {
      throw new Error(`Validation failed (numeric string is expected but received "${value}")`);
    }
    return parsed;
  }
}

export class ParseBoolPipe implements PipeTransform<string, boolean> {
  transform(value: string): boolean {
    if (value === 'true' || value === '1') return true;
    if (value === 'false' || value === '0') return false;
    throw new Error(`Validation failed (boolean string is expected but received "${value}")`);
  }
}

export class DefaultValuePipe<T> implements PipeTransform<T, T> {
  constructor(private readonly defaultValue: T) {}
  transform(value: T): T {
    return value === undefined || value === null ? this.defaultValue : value;
  }
}

export class ParseArrayPipe implements PipeTransform<string | string[], string[]> {
  transform(value: string | string[]): string[] {
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') return value.split(',').map((v) => v.trim());
    return [];
  }
}

export const UseTransformPipes = { ParseIntPipe, ParseBoolPipe, ParseArrayPipe, DefaultValuePipe };
