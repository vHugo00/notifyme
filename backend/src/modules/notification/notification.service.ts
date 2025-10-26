import { PrismaService } from '@/common/prisma/prisma.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';

@Injectable()
export class NotificationService {
  constructor(
    private prisma: PrismaService,
    private amqpConnection: AmqpConnection,
  ) {}

  async createNotication(userId: string, dto: CreateNotificationDto) {
    const { title, message, scheduledAt } = dto;

    const notification = await this.prisma.notification.create({
      data: {
        userId,
        title,
        message,
        scheduledAt: new Date(scheduledAt),
        status: 'PENDING',
        createdAt: new Date(),
      },
    });

    if (!notification) {
      return 'Invalido';
    }

    await this.amqpConnection.publish('notifications', 'notification.created', {
      notificationId: notification.id,
    });

    return notification;
  }

  async findAll(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteNotification(userId: string, notificationId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found.');
    }

    await this.prisma.notification.delete({
      where: { id: notificationId },
    });

    return { message: 'Notification deleted successfully' };
  }
}
