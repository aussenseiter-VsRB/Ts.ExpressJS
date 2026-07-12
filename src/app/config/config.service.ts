import dotenv from 'dotenv';
import { ConfigKey, ConfigSchema } from './config.interface.js';

export class ConfigService {
  private readonly env: Record<string, string | undefined>;

  constructor() {
    dotenv.config();
    this.env = process.env;
  }

  get<T extends ConfigKey>(key: T): ConfigSchema[T] {
    const raw = this.env[key];
    if (raw === undefined) {
      throw new Error(`ConfigService: missing required environment variable "${key}"`);
    }
    return (key === 'PORT' ? Number(raw) : raw) as ConfigSchema[T];
  }

  getOr<T extends ConfigKey>(key: T, fallback: ConfigSchema[T]): ConfigSchema[T] {
    const raw = this.env[key];
    if (raw === undefined) return fallback;
    return (key === 'PORT' ? Number(raw) : raw) as ConfigSchema[T];
  }

  isDefined(key: ConfigKey): boolean {
    return this.env[key] !== undefined;
  }
}
