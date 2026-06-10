// src/users/users.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../auth/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async createUser(email: string, displayName: string | null = null) {
    const user = this.userRepo.create({
      email,
      login: displayName, // сохраняем имя в login
    });

    return this.userRepo.save(user);
  }

  async updateUserDisplayName(id: number, displayName: string | null) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new Error('User not found');
    }

    user.login = displayName; // обновляем login

    return this.userRepo.save(user);
  }
}