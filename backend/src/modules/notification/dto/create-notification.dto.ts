import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty } from 'class-validator';

export class CreateNotificationDto {
  @ApiProperty({ example: 'Sale' })
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Hi, we have a new sale' })
  @IsNotEmpty()
  message: string;

  @ApiProperty({ example: '2025-10-15' })
  @IsNotEmpty()
  @IsDateString()
  scheduledAt: string;
}
