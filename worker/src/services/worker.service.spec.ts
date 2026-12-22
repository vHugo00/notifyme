import { Logger } from '@nestjs/common';
import type { EmailService } from './email.service';
import type { PrismaService } from './prisma.service';
import { WorkerService } from './worker.service';

describe('WorkerService', () => {
  const notification = { updateMany: jest.fn(), findUnique: jest.fn() };
  const send = jest.fn();
  const service = new WorkerService(
    { notification } as unknown as PrismaService,
    { send } as unknown as EmailService,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    notification.updateMany.mockResolvedValue({ count: 1 });
    notification.findUnique.mockResolvedValue({
      id: '1',
      title: 'Sale',
      message: 'Hi, we have a new sale',
      user: { email: 'john@example.com' },
    });
  });

  it('should send the e-mail and mark the notification as sent', async () => {
    await service.handleNotificationDue({ notificationId: '1' });

    expect(send).toHaveBeenCalledWith({
      to: 'john@example.com',
      subject: 'Sale',
      text: 'Hi, we have a new sale',
    });
    expect(notification.updateMany).toHaveBeenLastCalledWith({
      where: { id: '1' },
      data: { status: 'SENT', sentAt: expect.any(Date) as Date },
    });
  });

  it('should ignore a notification that was already claimed', async () => {
    notification.updateMany.mockResolvedValue({ count: 0 });

    await service.handleNotificationDue({ notificationId: '1' });

    expect(send).not.toHaveBeenCalled();
  });

  it('should mark the notification as failed when the e-mail is not sent', async () => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    send.mockRejectedValue(new Error('SMTP unavailable'));

    await service.handleNotificationDue({ notificationId: '1' });

    expect(notification.updateMany).toHaveBeenLastCalledWith({
      where: { id: '1' },
      data: { status: 'FAILED' },
    });
  });
});
