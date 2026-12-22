import { CurrentUser } from '@/common/decorators/current-user.decorator';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { UserPayload } from '../auth/strategies/jwt.strategy';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationService } from './notification.service';

@ApiTags('Notification')
@ApiBearerAuth()
@Controller('notification')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  create(@CurrentUser() user: UserPayload, @Body() dto: CreateNotificationDto) {
    return this.notificationService.create(user.sub, dto);
  }

  @Get()
  findAll(@CurrentUser() user: UserPayload) {
    return this.notificationService.findAll(user.sub);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(
    @CurrentUser() user: UserPayload,
    @Param('id', ParseUUIDPipe) notificationId: string,
  ) {
    return this.notificationService.delete(user.sub, notificationId);
  }
}
