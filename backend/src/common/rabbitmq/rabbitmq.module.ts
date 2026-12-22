import type { Env } from '@/env';
import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export const NOTIFICATIONS_EXCHANGE = 'notifications';

@Module({
  imports: [
    RabbitMQModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        uri: config.get('RABBITMQ_URL', { infer: true }),
        exchanges: [{ name: NOTIFICATIONS_EXCHANGE, type: 'topic' }],
        connectionInitOptions: { wait: true, timeout: 20_000 },
      }),
    }),
  ],
  exports: [RabbitMQModule],
})
export class RabbitmqModule {}
