// src/entities/auth/auth.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import nodemailer from 'nodemailer';
import { User } from './user.entity';
import { UserRole } from './user-role.entity';
import { Role } from './role.entity';

@Injectable()
export class AuthService {
  private transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.yandex.ru',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: true, // для 465 обязательно true
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(UserRole)
    private readonly userRoleRepo: Repository<UserRole>,
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    private readonly jwt: JwtService,
  ) {
    console.log('SMTP_USER =', process.env.SMTP_USER);
    console.log('SMTP_PASS length =', process.env.SMTP_PASS?.length);

    this.transporter.verify((err, success) => {
      if (err) {
        console.error('SMTP verify error:', err);
      } else {
        console.log('SMTP verify success:', success);
      }
    });
  }

  // --- Роли пользователя ---

  private async getUserRolesCodes(userId: number): Promise<string[]> {
    // предполагаем, что в UserRole есть relations: user, role
    const userRoles = await this.userRoleRepo.find({
      where: {
        user: {
          id: userId,
        },
      } as any,
      relations: {
        role: true,
      },
    });

    const codes = userRoles
      .map((ur) => ur.role?.name) // в Role поле name
      .filter((v): v is string => !!v);

    // если в БД нет ни одной роли — дефолтим к 'user'
    return codes.length ? codes : ['user'];
  }

  // --- JWT ---

  private buildAuthToken(user: {
    id: number;
    email: string | null;
    login: string | null;
    phone: string | null;
    roles: string[];
  }) {
    return this.jwt.sign({
      sub: user.id,
      email: user.email,
      display_name: user.login, // login идёт в payload как display_name
      phone: user.phone,
      roles: user.roles,
    });
  }

  // --- Magic link ---

  async requestMagicLink(email: string) {
    let user = await this.userRepo.findOne({ where: { email } });

    if (!user) {
      user = this.userRepo.create({
        email,
        login: null,
        phone: null,
      });
      user = await this.userRepo.save(user);
    }

    const magicToken = this.jwt.sign(
      { sub: user.id, email: user.email },
      { expiresIn: '15m' },
    );

    const baseUrl = process.env.APP_BASE_URL || 'http://localhost:5173';
    const magicUrl = `${baseUrl}/auth?token=${encodeURIComponent(
      magicToken,
    )}`;

    console.log('Magic link:', magicUrl);

    try {
      const info = await this.transporter.sendMail({
        from: `"BeanGo" <${process.env.SMTP_USER}>`,
        to: email,
        subject: 'Вход в BeanGo без пароля',
        text:
          `Здравствуйте!\n\n` +
          `Для входа в BeanGo перейдите по ссылке:\n${magicUrl}\n\n` +
          `Если вы не запрашивали вход, просто проигнорируйте это письмо.`,
        html: `
          <p>Здравствуйте!</p>
          <p>Для входа в <b>BeanGo</b> нажмите на кнопку ниже:</p>
          <p>
            <a href="${magicUrl}" style="
              display:inline-block;
              padding:8px 16px;
              background:#4CAF50;
              color:#ffffff;
              text-decoration:none;
              border-radius:4px;
            ">
              Войти в BeanGo
            </a>
          </p>
          <p>Если кнопка не работает, скопируйте эту ссылку в адресную строку браузера:</p>
          <p><a href="${magicUrl}">${magicUrl}</a></p>
          <p>Если вы не запрашивали вход, просто проигнорируйте это письмо.</p>
        `,
      });

      console.log('Mail sent:', info.messageId, info.response);
    } catch (err) {
      console.error('sendMail error:', err);
    }

    return { message: 'Если почта существует, ссылка для входа отправлена' };
  }

  async verifyMagicLink(token: string) {
    const payload = this.jwt.verify(token) as { sub: number; email: string };

    const user = await this.userRepo.findOne({ where: { id: payload.sub } });
    if (!user) {
      throw new Error('User not found');
    }

    const roles = await this.getUserRolesCodes(user.id);

    const authToken = this.buildAuthToken({
      id: user.id,
      email: user.email,
      login: user.login,
      phone: user.phone,
      roles,
    });

    return {
      user: {
        ...user,
        display_name: user.login, // наружу как display_name
        roles,
      },
      token: authToken,
    };
  }

  // --- Профиль / текущее состояние ---

  async getMe(userId: number) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    const roles = await this.getUserRolesCodes(user.id);

    return {
      user: {
        ...user,
        display_name: user.login, // login -> display_name
        roles,
      },
      cart: user.cart_json ?? null, // отдаём сохранённую корзину
    };
  }

  async updateProfile(
    userId: number,
    dto: { display_name?: string | null; phone?: string | null },
  ) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    if (dto.display_name !== undefined) {
      user.login = dto.display_name?.trim() || null; // сохраняем в login
    }

    if (dto.phone !== undefined) {
      const phone = dto.phone?.trim() || null;
      user.phone = phone && phone.length > 0 ? phone : null;
    }

    const saved = await this.userRepo.save(user);

    const roles = await this.getUserRolesCodes(saved.id);

    const authToken = this.buildAuthToken({
      id: saved.id,
      email: saved.email,
      login: saved.login,
      phone: saved.phone,
      roles,
    });

    return {
      user: {
        ...saved,
        display_name: saved.login,
        roles,
      },
      token: authToken,
    };
  }

  // --- Корзина ---

  async getCart(userId: number) {
    console.log('getCart userId =', userId);

    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    console.log('getCart cart_json =', user.cart_json);

    return {
      cart: user.cart_json ?? null,
    };
  }

  async saveCart(userId: number, cart: any) {
    console.log('saveCart userId =', userId, 'cart =', cart);

    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    user.cart_json = cart ?? null;
    const saved = await this.userRepo.save(user);

    console.log('saveCart saved.cart_json =', saved.cart_json);

    return {
      cart: saved.cart_json ?? null,
    };
  }
}