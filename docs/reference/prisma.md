# Prisma

Database setup, schema conventions, and Prisma v7 migration notes.

## Schema

Located at `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
}
```

## Environment

```
DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
```

## Commands

```bash
# Generate Prisma client (required after schema changes)
npx prisma generate

# Create a migration
npx prisma migrate dev --name <description>

# Apply migrations in production
npx prisma migrate deploy

# Open Prisma Studio (visual DB browser)
npx prisma studio

# Reset database (destructive)
npx prisma migrate reset
```

## Driver Adapter Pattern (v7)

Prisma v7 removed the binary engine. This project uses `@prisma/adapter-pg`:

```typescript
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });
```

This is encapsulated in `PrismaService` (`src/app/config/prisma.service.ts`).

## PrismaService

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

### Lifecycle

- `onModuleInit()` → `$connect()` — called when module registry starts
- `onModuleDestroy()` → `$disconnect()` — called on graceful shutdown

## Adding a Model

1. Add to `prisma/schema.prisma`:

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

2. Run migration:

```bash
npx prisma migrate dev --name add-user-model
```

3. Use in a service:

```typescript
@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany();
  }

  async findOne(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }
}
```

## v6 → v7 Migration Notes

| v6 | v7 |
|----|-----|
| `engineType = "library"` in schema | Removed — use `PrismaPg` adapter |
| Binary engine by default | Driver adapter required |
| `datasource db { url = env("DATABASE_URL") }` | `datasource db { provider = "postgresql" }` (URL via adapter) |
| `prisma.config.ts` with `defineConfig()` | Not used in this project |

## Dependencies

```json
{
  "prisma": "^7.8.0",
  "@prisma/client": "^7.8.0",
  "@prisma/adapter-pg": "^7.8.0",
  "pg": "^8.22.0",
  "@types/pg": "^8.20.0"
}
```
