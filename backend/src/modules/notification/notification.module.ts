import { PrismaModule } from '@/common/prisma/prisma.module';
import { RabbitmqModule } from '@/common/rabbitmq/rabbitmq.module';
import { Module } from '@nestjs/common';
import { NotificationController } from './notification.controller';
import { NotificationScheduler } from './notification.scheduler';
import { NotificationService } from './notification.service';

@Module({
  imports: [PrismaModule, RabbitmqModule],
  controllers: [NotificationController],
  providers: [NotificationService, NotificationScheduler],
})
export class NotificationModule {}
