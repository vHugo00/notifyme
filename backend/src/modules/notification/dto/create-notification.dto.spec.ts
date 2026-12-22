import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateNotificationDto } from './create-notification.dto';

describe('CreateNotificationDto', () => {
  const countErrors = async (scheduledAt: string) => {
    const dto = plainToInstance(CreateNotificationDto, {
      title: 'Sale',
      message: 'Hi, we have a new sale',
      scheduledAt,
    });

    return (await validate(dto)).length;
  };

  it.each(['2027-01-15T12:00:00Z', '2027-01-15T12:00:00-03:00'])(
    'should accept %s',
    async (scheduledAt) => {
      await expect(countErrors(scheduledAt)).resolves.toBe(0);
    },
  );

  it.each(['tomorrow', '2027-01-15', '2027-01-15T12:00:00'])(
    'should reject %s',
    async (scheduledAt) => {
      await expect(countErrors(scheduledAt)).resolves.toBe(1);
    },
  );
});
