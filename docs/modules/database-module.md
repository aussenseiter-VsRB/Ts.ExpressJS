# Database Module

Prisma v7 integration using the driver adapter pattern.

## Files

```
src/app/config/
├── database.module.ts    # @Module declaration
├── prisma.service.ts     # PrismaService implementation
└── index.ts              # Barrel export
```

## PrismaService

Extends `PrismaClient` with lifecycle hooks and driver adapter support.

```typescript
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
    super({ adapter });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
```

### Key Details

- Uses `@prisma/adapter-pg` (`PrismaPg`) instead of the deprecated binary engine
- Connection string comes from `DATABASE_URL` env var
- `onModuleInit` connects; `onModuleDestroy` disconnects (lifecycle hooks handled by the module registry)

## Usage in Services

```typescript
import { Injectable } from '#core/decorators/injectable.decorator.js';
import { PrismaService } from '#config/prisma.service.js';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany();
  }
}
```

## Prisma Schema

Located at `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
}
```

### Commands

```bash
# Generate client
npx prisma generate

# Create migration
npx prisma migrate dev --name <name>

# Open Prisma Studio
npx prisma studio
```

## Module Declaration

```typescript
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class DatabaseModule {}
```

## Adding Models

1. Define model in `prisma/schema.prisma`
2. Run `npx prisma migrate dev --name <description>`
3. Use `PrismaService` in your service — it's already typed from the generated client
