import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';
import type { Env } from '../env';

interface SendEmailParams {
  to: string;
  subject: string;
  text: string;
}

@Injectable()
export class EmailService {
  private readonly transporter: Transporter;
  private readonly from: string;

  constructor(config: ConfigService<Env, true>) {
    const user = config.get('MAIL_USER', { infer: true });
    const pass = config.get('MAIL_PASS', { infer: true });

    this.from = config.get('MAIL_FROM', { infer: true });
    this.transporter = createTransport({
      host: config.get('MAIL_HOST', { infer: true }),
      port: config.get('MAIL_PORT', { infer: true }),
      auth: user ? { user, pass } : undefined,
    });
  }

  async send({ to, subject, text }: SendEmailParams) {
    await this.transporter.sendMail({ from: this.from, to, subject, text });
  }
}
