// src/entities/menu/menu.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './category.entity';
import { MenuItem } from './menu-item.entity';
import { Topping } from './topping.entity';
import { CupSize } from './cup-size.entity';
import { MenuItemSize } from './menu-item-size.entity';
import { MenuService } from './menu.service';
import { MenuController } from './menu.controller';
import { CupSizeController } from './cup-size.controller'; // 👈 новый импорт

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Category,
      MenuItem,
      Topping,
      CupSize,
      MenuItemSize,
    ]),
  ],
  providers: [MenuService],
  controllers: [MenuController, CupSizeController], // 👈 добавили
})
export class MenuModule {}