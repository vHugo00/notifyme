import { RabbitSubscribe } from '@golevelup/nestjs-rabbitmq';
import { Injectable, Logger } from '@nestjs/common';
import { EmailService } from './email.service';
import { discardMessage } from './discard-message';
import { PrismaService } from './prisma.service';

export const NOTIFICATIONS_EXCHANGE = 'notifications';

interface NotificationDueMessage {
  notificationId: string;
}

@Injectable()
export class WorkerService {
  private readonly logger = new Logger(WorkerService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  @RabbitSubscribe({
    exchange: NOTIFICATIONS_EXCHANGE,
    routingKey: 'notification.due',
    queue: 'notifications.email',
    errorHandler: discardMessage,
  })
  async handleNotificationDue({ notificationId }: NotificationDueMessage) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
      include: { user: { select: { email: true } } },
    });

    if (!notification) {
      return;
    }

    const { count } = await this.prisma.notification.updateMany({
      where: { id: notificationId, status: 'PENDING' },
      data: { status: 'PROCESSING' },
    });

    if (count === 0) {
      return;
    }

    try {
      await this.emailService.send({
        to: notification.user.email,
        subject: notification.title,
        text: notification.message,
      });
    } catch (error) {
      this.logger.error(
        `Could not send notification ${notificationId}.`,
        error,
      );

      await this.prisma.notification.updateMany({
        where: { id: notificationId },
        data: { status: 'FAILED' },
      });

      return;
    }

    await this.prisma.notification.updateMany({
      where: { id: notificationId },
      data: { status: 'SENT', sentAt: new Date() },
    });
  }
}
