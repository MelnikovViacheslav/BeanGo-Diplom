import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    UseGuards,
  } from '@nestjs/common';
  import { JwtAuthGuard } from '../auth/jwt-auth.guard';
  import { RolesGuard } from '../auth/roles.guard';
  import { Roles } from '../auth/roles.decorator';
  import { AdminUsersService } from './admin-users.service';
  import { AdminUserDto } from './dto/admin-user.dto';
  
  @UseGuards(JwtAuthGuard, RolesGuard)
  // ВАЖНО: если в main.ts есть app.setGlobalPrefix('api'),
  // здесь должно быть только 'admin/users'.
  @Controller('admin/users')
  export class AdminUsersController {
    constructor(private readonly adminUsersService: AdminUsersService) {}
  
    @Get()
    @Roles('admin')
    findAll() {
      return this.adminUsersService.findAll();
    }
  
    @Post()
    @Roles('admin')
    create(@Body() body: AdminUserDto) {
      return this.adminUsersService.create(body);
    }
  
    @Patch(':id')
    @Roles('admin')
    update(@Param('id') id: string, @Body() body: AdminUserDto) {
      return this.adminUsersService.update(Number(id), body);
    }
  
    @Delete(':id')
    @Roles('admin')
    remove(@Param('id') id: string) {
      return this.adminUsersService.remove(Number(id));
    }
  }