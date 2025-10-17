import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty } from 'class-validator';

export class CreateNotificationDto {
  @ApiProperty({ example: 'Promoção' })
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Olá, temos uma promoção nova' })
  @IsNotEmpty()
  message: string;

  @ApiProperty({ example: '2025-10-15' })
  @IsNotEmpty()
  @IsDateString()
  scheduledAt: string;
}
