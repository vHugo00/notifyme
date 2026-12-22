import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { type Env, envSchema } from './env';
import { EmailService } from './services/email.service';
import { PrismaService } from './services/prisma.service';
import {
  NOTIFICATIONS_EXCHANGE,
  WorkerService,
} from './services/worker.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      validate: (env) => envSchema.parse(env),
      isGlobal: true,
    }),
    RabbitMQModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        uri: config.get('RABBITMQ_URL', { infer: true }),
        exchanges: [{ name: NOTIFICATIONS_EXCHANGE, type: 'topic' }],
        prefetchCount: 10,
        connectionInitOptions: { wait: true, timeout: 20_000 },
      }),
    }),
  ],
  providers: [PrismaService, EmailService, WorkerService],
})
export class WorkerModule {}
