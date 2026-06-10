// src/entities/auth/dto/update-profile.dto.ts
import { IsOptional, IsString, Length, Matches } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @Length(1, 255)
  display_name?: string;

  @IsOptional()
  @IsString()
  @Length(5, 32)
  @Matches(/^[0-9+()\-\s]+$/)
  phone?: string;
}