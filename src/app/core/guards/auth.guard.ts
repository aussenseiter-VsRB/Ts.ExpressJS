import type { CanActivate, ExecutionContext } from '#core/interfaces.js';
import { Public, isPublic } from '#shared/decorators/public.decorator.js';
import { UnauthorizedException } from '../exceptions/http.exception.js';

export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const handler = context.getHandler();
    const controller = context.getClass();

    if (isPublic(controller) || isPublic(controller.prototype, handler.name)) {
      return true;
    }

    const request = context.getRequest();
    if (!request.user) {
      throw new UnauthorizedException('Authentication required');
    }
    return true;
  }
}

export { Public };
