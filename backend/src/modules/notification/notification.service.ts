import { PrismaService } from '@/common/prisma/prisma.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationService {
  constructor(private readonly prisma: PrismaService) {}

  create(
    userId: string,
    { title, message, scheduledAt }: CreateNotificationDto,
  ) {
    return this.prisma.notification.create({
      data: { userId, title, message, scheduledAt: new Date(scheduledAt) },
    });
  }

  findAll(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async delete(userId: string, notificationId: string) {
    const { count } = await this.prisma.notification.deleteMany({
      where: { id: notificationId, userId },
    });

    if (count === 0) {
      throw new NotFoundException('Notification not found.');
    }
  }
}
