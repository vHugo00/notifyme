import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import type { UserPayload } from '../auth/strategies/jwt.strategy';

@ApiTags('Notification')
@Controller('notification')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  create(@CurrentUser() user: UserPayload, @Body() dto: CreateNotificationDto) {
    console.log('Usuário logado:', user);

    return this.notificationService.createNotication(user.sub, dto);
  }

  @Get()
  findAll(@CurrentUser() user: UserPayload) {
    return this.notificationService.findAll(user.sub);
  }

  @Delete(':id')
  delete(
    @CurrentUser() user: UserPayload,
    @Param('id') notificationId: string,
  ) {
    return this.notificationService.deleteNotification(
      user.sub,
      notificationId,
    );
  }
}
