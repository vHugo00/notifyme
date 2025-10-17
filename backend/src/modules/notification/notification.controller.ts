import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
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
    // user = { sub: 'uuid-do-usuario' }

    return this.notificationService.createNotication(user.sub, dto);
  }

  @Get()
  findAll(@CurrentUser() user: UserPayload) {
    // Extrai apenas o ID do usuário (sub) do payload JWT
    return this.notificationService.findAll(user.sub);
  }
}
