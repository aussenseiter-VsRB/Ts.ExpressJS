import { Injectable } from '#core/decorators/injectable.decorator.js';

@Injectable()
export class AppService {
  getHello(): { message: string } {
    return { message: 'Ts.ExpressJS API is running' };
  }
}
