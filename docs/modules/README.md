# Modules

Infrastructure modules provide application-wide services: configuration, database access, core pipeline utilities, and shared helpers.

Each module is a self-contained unit decorated with `@Module` and can be imported by feature modules or the root `AppModule`.

## Module List

### [Config Module](config-module.md)
Typed access to environment variables via `ConfigService`.

### [Database Module](database-module.md)
Prisma v7 integration with `PrismaService` (driver adapter pattern).

### [Core Module](core-module.md)
Global providers — guards, interceptors, pipes, filters — available everywhere.

### [Shared Module](shared-module.md)
Utility functions, constants, and custom decorators (`@Public`, `@Roles`, `@CurrentUser`).

## How Modules Are Used

```typescript
// app.module.ts
import { CoreModule } from '#config/core.module.js';
import { ConfigModule } from '#config/config.module.js';
import { DatabaseModule } from '#config/database.module.js';
import { SharedModule } from '#shared/shared.module.js';

@Module({
  imports: [
    CoreModule,       // Guards, interceptors, pipes, filters
    ConfigModule,     // ConfigService
    DatabaseModule,   // PrismaService
    SharedModule,     // Utilities, constants, decorators
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

## Import Rules

- `CoreModule`, `ConfigModule`, `DatabaseModule`, and `SharedModule` are typically imported **once** at the root level
- Feature modules under `src/app/modules/` import what they need from these infrastructure modules
- All infrastructure modules export their providers so they're available to importers
