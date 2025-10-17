import { PrismaService } from '@/common/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationService {
  constructor(private prisma: PrismaService) {}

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

    return { message: `Notificação criada com sucesso` };
  }

  async findAll(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
