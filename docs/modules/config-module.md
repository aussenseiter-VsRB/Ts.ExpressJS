# Config Module

Typed, validated access to environment variables.

## Files

```
src/app/config/
├── config.interface.ts   # ConfigSchema type definition
├── config.service.ts     # ConfigService implementation
├── config.module.ts      # @Module declaration
└── index.ts              # Barrel export
```

## ConfigService

Loads `.env` via `dotenv` and exposes `process.env` with type safety.

```typescript
import { ConfigService } from '#config/config.service.js';

@Injectable()
export class AppService {
  constructor(private readonly config: ConfigService) {}

  getPort() {
    return this.config.get('PORT');  // typed as number
  }

  getDbUrl() {
    return this.config.get('DATABASE_URL');  // typed as string
  }
}
```

### Methods

| Method | Signature | Description |
|--------|-----------|-------------|
| `get(key)` | `get<T extends ConfigKey>(key: T): ConfigSchema[T]` | Returns env value or throws if missing. `PORT` is auto-converted to `number`. |
| `getOr(key, fallback)` | `getOr<T>(key: T, fallback: ConfigSchema[T]): ConfigSchema[T]` | Returns env value or fallback if missing. |
| `isDefined(key)` | `isDefined(key: ConfigKey): boolean` | Checks if env variable is set. |

## ConfigSchema

Defined in `config.interface.ts`:

```typescript
export interface ConfigSchema {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT: number;
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  CORS_ORIGIN: string;
  LOG_LEVEL: 'error' | 'warn' | 'info' | 'debug';
}

export type ConfigKey = keyof ConfigSchema;
```

Add new keys here to get full type safety across the application.

## Module Declaration

```typescript
@Module({
  providers: [ConfigService],
  exports: [ConfigService],
})
export class ConfigModule {}
```

## Adding New Config Keys

1. Add the key and type to `ConfigSchema` in `config.interface.ts`
2. Set the value in `.env`
3. Use it anywhere via `ConfigService.get('YOUR_KEY')`
