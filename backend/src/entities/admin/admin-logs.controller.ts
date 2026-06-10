import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AdminLogsService } from './admin-logs.service';

@Controller('admin/logs') // будет /api/admin/logs при globalPrefix('api')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminLogsController {
  constructor(private readonly adminLogsService: AdminLogsService) {}

  @Get()
  @Roles('admin')
  findAll(
    @Query('userId') userId?: string,
    @Query('role') role?: string,
    @Query('action') action?: string,
  ) {
    return this.adminLogsService.findAll({
      userId: userId ? Number(userId) : undefined,
      role: role || undefined,
      action: action || undefined,
    });
  }
}