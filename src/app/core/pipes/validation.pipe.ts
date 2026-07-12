import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import type { PipeTransform, ArgumentMetadata } from '#core/interfaces.js';

export class ValidationPipe implements PipeTransform {
  async transform(value: any, metadata: ArgumentMetadata): Promise<any> {
    const { metatype } = metadata;
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }
    const object = plainToInstance(metatype as any, value);
    const errors = await validate(object as object, {
      whitelist: true,
      forbidUnknownValues: true,
    });
    if (errors.length > 0) {
      const messages = errors.map((e) => ({
        property: e.property,
        constraints: e.constraints,
      }));
      throw new BadRequestException(messages);
    }
    return object;
  }

  private toValidate(metatype: Function): boolean {
    const types: Function[] = [String, Boolean, Number, Array, Object, Date];
    return !types.includes(metatype);
  }
}

export class BadRequestException extends Error {
  readonly statusCode = 400;
  constructor(public readonly errors: unknown) {
    super('Validation failed');
  }
}
