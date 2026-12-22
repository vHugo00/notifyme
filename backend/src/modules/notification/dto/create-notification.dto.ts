import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateNotificationDto {
  @ApiProperty({ example: 'Sale' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Hi, we have a new sale' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({ example: '2027-01-15T12:00:00Z' })
  @IsDateString({ strict: true })
  @Matches(/T.*(Z|[+-]\d{2}:\d{2})$/, {
    message: 'scheduledAt must include a time and a timezone',
  })
  scheduledAt: string;
}
