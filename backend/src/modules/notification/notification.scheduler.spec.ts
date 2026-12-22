import type { PrismaService } from '@/common/prisma/prisma.service';
import type { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { Logger } from '@nestjs/common';
import { NotificationScheduler } from './notification.scheduler';

describe('NotificationScheduler', () => {
  const now = new Date('2027-01-15T12:00:00Z');
  const notification = { findMany: jest.fn() };
  const publish = jest.fn();
  const scheduler = new NotificationScheduler(
    { notification } as unknown as PrismaService,
    { publish } as unknown as AmqpConnection,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers({ now });
  });

  afterEach(() => jest.useRealTimers());

  it('should publish pending notifications that are due', async () => {
    notification.findMany.mockResolvedValue([{ id: '1' }, { id: '2' }]);

    await scheduler.publishDueNotifications();

    expect(notification.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: 'PENDING', scheduledAt: { lte: now } },
      }),
    );
    expect(publish.mock.calls).toEqual([
      ['notifications', 'notification.due', { notificationId: '1' }],
      ['notifications', 'notification.due', { notificationId: '2' }],
    ]);
  });

  it('should not throw when the broker is unavailable', async () => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    notification.findMany.mockResolvedValue([{ id: '1' }]);
    publish.mockRejectedValue(new Error('Connection closed'));

    await expect(scheduler.publishDueNotifications()).resolves.toBeUndefined();
  });
});
