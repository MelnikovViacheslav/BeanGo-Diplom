// src/auth/roles.guard.ts
import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [ctx.getHandler(), ctx.getClass()],
    );

    if (!requiredRoles) return true;

    const request = ctx.switchToHttp().getRequest();
    const user = request.user as { roles?: string[] } | undefined;

    console.log('RolesGuard required:', requiredRoles, 'user:', user);

    if (!user || !user.roles) return false;

    const roles = user.roles;

    return requiredRoles.some((role) => roles.includes(role));
  }
}