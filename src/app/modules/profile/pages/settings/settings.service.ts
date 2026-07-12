import { Injectable } from '#core/decorators/injectable.decorator.js';

@Injectable()
export class SettingsService {
  findAll(_query: Record<string, unknown>): Promise<unknown[]> {
    return Promise.resolve([]);
  }

  findOne(_id: string): Promise<unknown | null> {
    return Promise.resolve(null);
  }

  create(_body: Record<string, unknown>): Promise<unknown> {
    return Promise.resolve({});
  }

  update(_id: string, _body: Record<string, unknown>): Promise<unknown> {
    return Promise.resolve({});
  }

  delete(_id: string): Promise<void> {
    return Promise.resolve();
  }
}
