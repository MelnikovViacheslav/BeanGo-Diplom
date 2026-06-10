// src/entities/admin/dto/admin-user.dto.ts
export class AdminUserDto {
    id!: number;
    email!: string | null;      // допускаем null, как в User
    name!: string | null;
    roles!: string[];
    is_active!: boolean;
  }