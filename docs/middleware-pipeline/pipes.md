# Pipes

Pipes transform or validate individual parameters before the handler executes. They run after argument extraction and before interceptors. They implement the `PipeTransform` interface.

## Interface

```typescript
interface PipeTransform<T = any, R = any> {
  transform(value: T, metadata: ArgumentMetadata): R | Promise<R>;
}

interface ArgumentMetadata {
  type: 'body' | 'query' | 'param' | 'custom';
  metatype?: Function;  // The TypeScript type (for class-validator)
  data?: string;        // The parameter key (for @Param('id'))
}
```

## Built-in Pipes

### `ValidationPipe`

Uses `class-transformer` and `class-validator` to validate DTO objects.

```typescript
// core/pipes/validation.pipe.ts
export class ValidationPipe implements PipeTransform {
  async transform(value: any, metadata: ArgumentMetadata): Promise<any> {
    const { metatype } = metadata;
    if (!metatype || !this.toValidate(metatype)) {
      return value;  // Skip primitives
    }

    const object = plainToInstance(metatype, value);
    const errors = await validate(object, {
      whitelist: true,            // Strip unknown properties
      forbidUnknownValues: true,  // Throw on unknown properties
    });

    if (errors.length > 0) {
      const messages = errors.map((e) => ({
        property: e.property,
        constraints: e.constraints,
      }));
      throw new BadRequestException(messages);
    }

    return object;  // Returns the validated + transformed instance
  }
}
```

**Skipped types:** `String`, `Boolean`, `Number`, `Array`, `Object`, `Date` (primitives).

### `ParseIntPipe`

Converts string to number:

```typescript
export class ParseIntPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const parsed = Number(value);
    if (Number.isNaN(parsed)) {
      throw new Error(`Validation failed (numeric string is expected but received "${value}")`);
    }
    return parsed;
  }
}
```

### `ParseBoolPipe`

Converts string to boolean:

```typescript
export class ParseBoolPipe implements PipeTransform<string, boolean> {
  transform(value: string): boolean {
    if (value === 'true' || value === '1') return true;
    if (value === 'false' || value === '0') return false;
    throw new Error(`Validation failed (boolean string is expected but received "${value}")`);
  }
}
```

### `DefaultValuePipe<T>`

Fills `undefined`/`null` with a default:

```typescript
export class DefaultValuePipe<T> implements PipeTransform<T, T> {
  constructor(private readonly defaultValue: T) {}
  transform(value: T): T {
    return value === undefined || value === null ? this.defaultValue : value;
  }
}
```

### `ParseArrayPipe`

Splits comma-separated strings into arrays:

```typescript
export class ParseArrayPipe implements PipeTransform<string | string[], string[]> {
  transform(value: string | string[]): string[] {
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') return value.split(',').map((v) => v.trim());
    return [];
  }
}
```

## Usage

### Apply to a Single Method

```typescript
@UsePipes(ValidationPipe)
@Post()
create(@Body() body: CreateUserDto) {
  // body is validated and transformed
}
```

### Apply to an Entire Controller

```typescript
@UsePipes(ValidationPipe)
@Controller('/users')
export class UserController {
  @Post()
  create(@Body() body: CreateUserDto) {}   // Validated

  @Put(':id')
  update(@Body() body: UpdateUserDto) {}   // Also validated
}
```

### Transform Pipes on Params

```typescript
@Get(':id')
findOne(@Param('id', ParseIntPipe) id: number) {
  // id is now a number, not a string
}
```

## DTO Validation Example

```typescript
import { IsString, IsEmail, IsOptional, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  bio?: string;
}
```

```typescript
@Post()
@UsePipes(ValidationPipe)
create(@Body() body: CreateUserDto) {
  // body.name is guaranteed to be a string with length >= 2
  // body.email is guaranteed to be a valid email
  // body.bio is optional
  return this.userService.create(body);
}
```

**Invalid request (400 response):**

```json
{
  "statusCode": 400,
  "message": [
    { "property": "name", "constraints": { "minLength": "name must be longer than or equal to 2 characters" } },
    { "property": "email", "constraints": { "isEmail": "email must be an email" } }
  ],
  "error": "Bad Request",
  "timestamp": "2026-07-12T09:00:00.000Z",
  "path": "/users"
}
```

## Creating Custom Pipes

```typescript
import { PipeTransform } from '#core/interfaces.js';

export class ParseEnumPipe implements PipeTransform<string, string> {
  constructor(private readonly enumValues: string[]) {}

  transform(value: string): string {
    if (!this.enumValues.includes(value)) {
      throw new Error(`Validation failed. "${value}" must be one of: ${this.enumValues.join(', ')}`);
    }
    return value;
  }
}

// Usage
@Get('filter')
filter(@Query('status', new ParseEnumPipe(['active', 'inactive', 'pending'])) status: string) {}
```

## Execution Order

Pipes run on each parameter individually, in parameter order:

```typescript
@Post()
create(
  @Body() body: CreateUserDto,    // ValidationPipe runs first (index 0)
  @Query('role') role: string,     // ParseEnumPipe runs second (index 1)
) {}
```

If any pipe throws, the request is rejected immediately — subsequent pipes and the handler do not run.
