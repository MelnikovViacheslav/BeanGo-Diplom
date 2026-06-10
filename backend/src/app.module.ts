// src/app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

import { AppController } from './app.controller';
import { AppService } from './app.service';

// auth
import { AuthModule } from './entities/auth/auth.module';
import { User } from './entities/auth/user.entity';
import { UserRole } from './entities/auth/user-role.entity';
import { Role } from './entities/auth/role.entity';

// menu
import { Category } from './entities/menu/category.entity';
import { MenuItem } from './entities/menu/menu-item.entity';
import { Topping } from './entities/menu/topping.entity';
import { CupSize } from './entities/menu/cup-size.entity';
import { MenuItemSize } from './entities/menu/menu-item-size.entity';
import { MenuModule } from './entities/menu/menu.module';

// orders
import { Order } from './entities/order/order.entity';
import { OrderItem } from './entities/order/order-item.entity';
import { OrderItemTopping } from './entities/order/order-item-topping.entity';
import { OrderStatus } from './entities/order/order-status.entity';
import { OrderModule } from './entities/order/order.module';

// cart / employee / manager
import { CartModule } from './entities/cart/cart.module';
import { EmployeeModule } from './entities/employee/employee.module';
import { EmployeeActionLog } from './entities/employee/employee-action-log.entity';
import { ManagerModule } from './entities/manager/manager.module';

// admin
import { AdminModule } from './entities/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'static'),
      serveRoot: '/static',
    }),

    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.TYPEORM_HOST || 'localhost',
      port: parseInt(process.env.TYPEORM_PORT || '5432', 10),
      username: process.env.TYPEORM_USERNAME || 'postgres',
      password: process.env.TYPEORM_PASSWORD || 'Ztero5678',
      database: process.env.TYPEORM_DATABASE || 'beango_db',
      entities: [
        User,
        UserRole,
        Role,
        Category,
        MenuItem,
        Topping,
        CupSize,
        MenuItemSize,
        Order,
        OrderItem,
        OrderItemTopping,
        OrderStatus,
        EmployeeActionLog,
      ],
      synchronize: false,
    }),

    AuthModule,
    MenuModule,
    OrderModule,
    CartModule,
    EmployeeModule,
    ManagerModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}