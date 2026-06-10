// src/entities/manager/manager.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module';
import { MenuItem } from '../menu/menu-item.entity';
import { Topping } from '../menu/topping.entity';
import { MenuItemSize } from '../menu/menu-item-size.entity';
import { CupSize } from '../menu/cup-size.entity';

import { ManagerMenuController } from './manager-menu.controller';
import { ManagerLogsController } from './manager-logs.controller';
import { EmployeeActionLog } from '../employee/employee-action-log.entity';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      MenuItem,
      Topping,
      MenuItemSize,   // 👈 добавили
      CupSize,        // 👈 добавили
      EmployeeActionLog, // для логов
    ]),
  ],
  controllers: [ManagerMenuController, ManagerLogsController],
})
export class ManagerModule {}