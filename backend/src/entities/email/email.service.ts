// src/email/email.service.ts
import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendMagicLink(email: string, token: string) {
    const baseUrl = process.env.APP_BASE_URL || 'http://localhost:5173';
    const link = `${baseUrl}/auth/magic?token=${encodeURIComponent(token)}`;

    await this.transporter.sendMail({
      from: `"BeanGo" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Ваш вход в BeanGo',
      text: `Для входа нажмите на ссылку: ${link}`,
      html: `<p>Для входа нажмите на ссылку:</p>
             <p><a href="${link}">${link}</a></p>`,
    });
  }
}