# Phase 1: Core Module System - Complete

## Overview
Implemented NestJS-style module system with DI container, decorators, and module registry in TypeScript.

## Files Created

### DI Container & Tokens
- `src/app/core/di/tokens.ts` - Injection tokens, metadata keys, Provider types
- `src/app/core/di/container.ts` - DI Container with circular dependency detection

### Decorators
- `src/app/core/decorators/module.decorator.ts` - `@Module({ imports, controllers, providers, exports })`
- `src/app/core/decorators/controller.decorator.ts` - `@Controller('/path')`
- `src/app/core/decorators/injectable.decorator.ts` - `@Injectable()`, `@Inject(token)`
- `src/app/core/decorators/method.decorators.ts` - `@Get()`, `@Post()`, `@Put()`, `@Delete()`, `@Patch()`
- `src/app/core/decorators/param.decorators.ts` - `@Param()`, `@Body()`, `@Query()`, `@Headers()`, etc.
- `src/app/core/decorators/guards.decorator.ts` - `@UseGuards()`, `CanActivate` interface
- `src/app/core/decorators/interceptors.decorator.ts` - `@UseInterceptors()`, `NestInterceptor` interface
- `src/app/core/decorators/pipes.decorator.ts` - `@UsePipes()`, `PipeTransform` interface
- `src/app/core/decorators/filters.decorator.ts` - `@UseFilters()`, `ExceptionFilter` interface
- `src/app/core/decorators/index.ts` - Barrel export

### Module System
- `src/app/core/module/module.ts` - Base Module class with lifecycle hooks
- `src/app/core/module/module-registry.ts` - Module registration, controller instantiation, route mounting
- `src/app/core/module/index.ts` - Barrel export

## Key Features Implemented

1. **Dependency Injection Container**
   - Singleton container with `register()`, `resolve()`, `get()`, `has()`
   - Circular dependency detection
   - Supports `useClass`, `useValue`, `useFactory` providers

2. **Decorator Metadata System**
   - Uses `reflect-metadata` for runtime metadata
   - All decorators store metadata via `Reflect.defineMetadata()`
   - Retrieval via `Reflect.getMetadata()`

3. **Module Registration**
   - Recursive import resolution
   - Provider registration with dependency resolution
   - Controller instantiation with dependency injection
   - Route registration with Express router
   - Lifecycle hooks: `onModuleInit`, `onModuleDestroy`, `onApplicationBootstrap`, `onApplicationShutdown`

4. **Route Handling**
   - Method decorators store route metadata
   - Parameter decorators store parameter extraction info
   - Automatic Express route registration with proper path prefixing

## Usage Example

```typescript
// Module definition
@Module({
  imports: [OtherModule],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}

// Controller
@Controller('/users')
export class UserController {
  constructor(private readonly userService: UserService) {}
  
  @Get()
  async findAll(@Query() query) {
    return this.userService.findAll(query);
  }
}

// Service
@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}
  
  async findAll(query) {
    return this.prisma.user.findMany({ where: query });
  }
}
```

## Toolchain Decision (Important)

NestJS-style DI relies on `emitDecoratorMetadata` (`design:paramtypes`) to auto-resolve
constructor dependencies. **esbuild/tsx does NOT emit decorator metadata**, and
`@swc-node/register` is currently incompatible with Node 26. Therefore the project
compiles with **`tsc`** (which fully supports `emitDecoratorMetadata`) and runs the
compiled output from `dist/` — the same approach NestJS uses by default.

- `npm run dev` → `tsc --watch` + `node --watch dist/main.js`
- `npm run build` → `tsc`
- `npm start` → `node dist/main.js`

### Path Aliases
- `tsconfig.json` `paths` (→ `./src/*`) are used for **typechecking**.
- `package.json` `imports` (`#/*` → `./dist/*`) are used for **runtime** resolution,
  because `tsc` does not rewrite subpath specifiers.

## Verification
- `npm run typecheck` passes (strict mode)
- `npm run build` produces valid `dist/`
- End-to-end smoke test confirmed: `@Module` + `@Controller` + `@Injectable` +
  `@Get('/:name')` + `@Param('name')` with constructor DI returns `200 {"message":"Hello, world"}`
- `#core/*` aliases verified working at both typecheck and runtime

## Next: Phase 2 - Core Infrastructure Modules
- ConfigModule with ConfigService
- DatabaseModule with PrismaService
- CoreModule with global middleware/pipes/guards
- SharedModule