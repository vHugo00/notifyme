import { PrismaService } from '@/common/prisma/prisma.service';
import { NOTIFICATIONS_EXCHANGE } from '@/common/rabbitmq/rabbitmq.module';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

const POLLING_INTERVAL_IN_MS = 10_000;
const BATCH_SIZE = 100;

@Injectable()
export class NotificationScheduler {
  private readonly logger = new Logger(NotificationScheduler.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly amqpConnection: AmqpConnection,
  ) {}

  @Interval(POLLING_INTERVAL_IN_MS)
  async publishDueNotifications() {
    try {
      const notifications = await this.prisma.notification.findMany({
        where: { status: 'PENDING', scheduledAt: { lte: new Date() } },
        orderBy: { scheduledAt: 'asc' },
        take: BATCH_SIZE,
        select: { id: true },
      });

      for (const { id } of notifications) {
        await this.amqpConnection.publish(
          NOTIFICATIONS_EXCHANGE,
          'notification.due',
          { notificationId: id },
        );
      }
    } catch (error) {
      this.logger.error('Could not publish due notifications.', error);
    }
  }
}
