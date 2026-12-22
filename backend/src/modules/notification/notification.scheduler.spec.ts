import type { PrismaService } from '@/common/prisma/prisma.service';
import type { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { Logger } from '@nestjs/common';
import { NotificationScheduler } from './notification.scheduler';

describe('NotificationScheduler', () => {
  const now = new Date('2027-01-15T12:00:00Z');
  const notification = { findMany: jest.fn(), updateMany: jest.fn() };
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
        where: {
          status: 'PENDING',
          scheduledAt: { lte: now },
          OR: [
            { publishedAt: null },
            { publishedAt: { lte: new Date('2027-01-15T11:55:00Z') } },
          ],
        },
      }),
    );
    expect(publish.mock.calls.map((call: unknown[]) => call[2])).toEqual([
      { notificationId: '1' },
      { notificationId: '2' },
    ]);
    expect(notification.updateMany).toHaveBeenCalledTimes(2);
  });

  it('should not throw when the broker is unavailable', async () => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    notification.findMany.mockResolvedValue([{ id: '1' }]);
    publish.mockRejectedValue(new Error('Connection closed'));

    await expect(scheduler.publishDueNotifications()).resolves.toBeUndefined();
    expect(notification.updateMany).not.toHaveBeenCalled();
  });

  it('should not start a new run while the previous one is active', async () => {
    notification.findMany.mockResolvedValue([]);

    await Promise.all([
      scheduler.publishDueNotifications(),
      scheduler.publishDueNotifications(),
    ]);

    expect(notification.findMany).toHaveBeenCalledTimes(1);
  });
});
