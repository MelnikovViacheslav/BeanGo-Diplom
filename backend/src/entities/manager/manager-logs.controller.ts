// src/entities/manager/manager-logs.controller.ts
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { EmployeeActionLog } from '../employee/employee-action-log.entity';

@UseGuards(JwtAuthGuard)
@Roles('manager')
@Controller('manager/logs')
export class ManagerLogsController {
  constructor(
    @InjectRepository(EmployeeActionLog)
    private readonly logRepo: Repository<EmployeeActionLog>,
  ) {}

  @Get('orders')
  async getOrderLogs(@Query('limit') limit = '100') {
    const take = Math.min(parseInt(limit, 10) || 100, 500);

    const logs = await this.logRepo.find({
      order: { created_at: 'DESC' } as any,
      take,
    });

    return logs;
  }
}