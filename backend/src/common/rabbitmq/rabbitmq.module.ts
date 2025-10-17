import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import type { Env } from '@/env';

@Module({
  imports: [
    ConfigModule,
    RabbitMQModule.forRootAsync({
      useFactory: (configService: ConfigService<Env, true>) => ({
        exchanges: [
          {
            name: 'notifications',
            type: 'topic',
          },
        ],
        uri: configService.get('RABBITMQ_URL', { infer: true }),
        connectionInitOptions: { wait: true },
      }),
      inject: [ConfigService],
    }),
  ],
  exports: [RabbitMQModule],
})
export class RabbitmqModule {}
