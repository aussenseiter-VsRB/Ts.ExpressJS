import type { CanActivate, ExecutionContext } from '#core/interfaces.js';
import { getRoles } from '#shared/decorators/roles.decorator.js';
import { ForbiddenException } from '../exceptions/http.exception.js';

export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const handler = context.getHandler();
    const controller = context.getClass();

    const roles = getRoles(controller) || getRoles(controller.prototype, handler.name);
    if (!roles || roles.length === 0) {
      return true;
    }

    const request = context.getRequest();
    const user = request.user;
    if (!user) {
      throw new ForbiddenException('Authentication required');
    }
    const userRoles: string[] = Array.isArray(user.roles) ? user.roles : [];
    const hasRole = roles.some((role) => userRoles.includes(role));
    if (!hasRole) {
      throw new ForbiddenException(`Requires one of roles: ${roles.join(', ')}`);
    }
    return true;
  }
}
