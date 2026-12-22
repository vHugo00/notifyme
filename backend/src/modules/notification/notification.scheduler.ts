import { PrismaService } from '@/common/prisma/prisma.service';
import { NOTIFICATIONS_EXCHANGE } from '@/common/rabbitmq/rabbitmq.module';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

const POLLING_INTERVAL_IN_MS = 10_000;
const REPUBLISH_AFTER_IN_MS = 5 * 60 * 1000;
const BATCH_SIZE = 100;
const PUBLISH_OPTIONS = { expiration: REPUBLISH_AFTER_IN_MS, timeout: 5_000 };

@Injectable()
export class NotificationScheduler {
  private isRunning = false;
  private readonly logger = new Logger(NotificationScheduler.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly amqpConnection: AmqpConnection,
  ) {}

  @Interval(POLLING_INTERVAL_IN_MS)
  async publishDueNotifications() {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;

    try {
      const now = new Date();
      const notifications = await this.prisma.notification.findMany({
        where: {
          status: 'PENDING',
          scheduledAt: { lte: now },
          OR: [
            { publishedAt: null },
            {
              publishedAt: {
                lte: new Date(now.getTime() - REPUBLISH_AFTER_IN_MS),
              },
            },
          ],
        },
        orderBy: { scheduledAt: 'asc' },
        take: BATCH_SIZE,
        select: { id: true },
      });

      for (const { id } of notifications) {
        await this.amqpConnection.publish(
          NOTIFICATIONS_EXCHANGE,
          'notification.due',
          { notificationId: id },
          PUBLISH_OPTIONS,
        );

        await this.prisma.notification.updateMany({
          where: { id },
          data: { publishedAt: new Date() },
        });
      }
    } catch (error) {
      this.logger.error('Could not publish due notifications.', error);
    } finally {
      this.isRunning = false;
    }
  }
}
