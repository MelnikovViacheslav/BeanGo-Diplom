// src/entities/admin/admin-users.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../auth/user.entity';
import { Role } from '../auth/role.entity';
import { UserRole } from '../auth/user-role.entity';
import { AdminUserDto } from './dto/admin-user.dto';

@Injectable()
export class AdminUsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(Role)
    private readonly rolesRepo: Repository<Role>,
    @InjectRepository(UserRole)
    private readonly userRolesRepo: Repository<UserRole>,
  ) {}

  async findAll(): Promise<AdminUserDto[]> {
    const users = await this.usersRepo.find({
      relations: {
        userRoles: { role: true },
      },
      order: { id: 'ASC' },
    });

    return users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.login ?? null,
      roles: (u.userRoles ?? []).map((ur) => ur.role.name),
      is_active: true, // или !u.is_blocked, если поле есть в сущности
    }));
  }

  async create(dto: AdminUserDto) {
    const user = this.usersRepo.create({
      email: dto.email,
      login: dto.name ?? dto.email,
    });
    await this.usersRepo.save(user);

    await this.setUserRoles(user.id, dto.roles ?? []);

    return this.findAll();
  }

  async update(id: number, dto: AdminUserDto) {
    await this.usersRepo.update(id, {
      email: dto.email,
      login: dto.name ?? dto.email,
    });

    await this.setUserRoles(id, dto.roles ?? []);

    return this.findAll();
  }

  async remove(id: number) {
    await this.userRolesRepo.delete({ user_id: id as any });
    await this.usersRepo.delete(id);
    return this.findAll();
  }

  private async setUserRoles(userId: number, roleNames: string[]) {
    // убираем все старые роли
    await this.userRolesRepo.delete({ user_id: userId as any });

    if (!roleNames.length) return;

    const roles = await this.rolesRepo.find({
      where: { name: roleNames as any }, // name: 'admin' | 'manager' | 'employee'
    });

    const userRoles = roles.map((r) =>
      this.userRolesRepo.create({
        user_id: userId as any,
        role_id: r.id as any,
      }),
    );

    await this.userRolesRepo.save(userRoles);
  }
}