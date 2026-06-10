import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../auth/user.entity';
import { Role } from '../auth/role.entity';
import { UserRole } from '../auth/user-role.entity';
import { EmployeeActionLog } from '../employee/employee-action-log.entity';
import { AdminUsersController } from './admin-users.controller';
import { AdminUsersService } from './admin-users.service';
import { AdminLogsController } from './admin-logs.controller';
import { AdminLogsService } from './admin-logs.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role, UserRole, EmployeeActionLog])],
  controllers: [AdminUsersController, AdminLogsController],
  providers: [AdminUsersService, AdminLogsService],
})
export class AdminModule {}