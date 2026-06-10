// src/entities/admin/admin-logs.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmployeeActionLog } from '../employee/employee-action-log.entity';
import { User } from '../auth/user.entity';

type LogFilters = {
  userId?: number;
  role?: string;   // оставим в типе, но игнорируем, раз колонки нет
  action?: string;
};

@Injectable()
export class AdminLogsService {
  constructor(
    @InjectRepository(EmployeeActionLog)
    private readonly logsRepo: Repository<EmployeeActionLog>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  async findAll(filters: LogFilters) {
    const qb = this.logsRepo
      .createQueryBuilder('log')
      .leftJoin(User, 'user', 'user.id = log.user_id')
      .orderBy('log.created_at', 'DESC')
      .limit(200);

    if (filters.userId) {
      qb.andWhere('log.user_id = :userId', { userId: filters.userId });
    }
    // фильтр по role убираем, так как колонки нет

    if (filters.action) {
      qb.andWhere('log.action ILIKE :action', {
        action: `%${filters.action}%`,
      });
    }

    const rows = await qb
      .select([
        'log.id AS id',
        'log.created_at AS created_at',
        'log.user_id AS user_id',
        'log.action AS action',
        'user.email AS user_email',
      ])
      .getRawMany<{
        id: number;
        created_at: Date;
        user_id: number | null;
        action: string;
        user_email: string | null;
      }>();

    return rows.map((r) => ({
      id: r.id,
      created_at: r.created_at.toISOString(),
      user_id: r.user_id,
      user_email: r.user_email,
      role: null,   // в таблице роли нет — отдаем null
      action: r.action,
      meta: null,   // метаданных тоже нет
    }));
  }
}