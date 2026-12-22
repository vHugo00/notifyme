import type { PrismaService } from '@/common/prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  const notification = { deleteMany: jest.fn() };
  const service = new NotificationService({
    notification,
  } as unknown as PrismaService);

  beforeEach(() => jest.resetAllMocks());

  it('should only delete notifications owned by the user', async () => {
    notification.deleteMany.mockResolvedValue({ count: 1 });

    await service.delete('user-1', 'notification-1');

    expect(notification.deleteMany).toHaveBeenCalledWith({
      where: { id: 'notification-1', userId: 'user-1' },
    });
  });

  it('should fail when the notification does not belong to the user', async () => {
    notification.deleteMany.mockResolvedValue({ count: 0 });

    await expect(
      service.delete('user-2', 'notification-1'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
