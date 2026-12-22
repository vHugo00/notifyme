import { Logger } from '@nestjs/common';
import type { Channel, ConsumeMessage } from 'amqplib';
import { discardMessage } from './discard-message';

describe('discardMessage', () => {
  beforeEach(() => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    jest.spyOn(Logger.prototype, 'warn').mockImplementation();
  });

  it('should not throw when the channel is closed', () => {
    const nack = jest.fn(() => {
      throw new Error('Channel closed');
    });

    expect(() =>
      discardMessage(
        { nack } as unknown as Channel,
        {} as ConsumeMessage,
        new Error('Connection lost'),
      ),
    ).not.toThrow();
    expect(nack).toHaveBeenCalledTimes(1);
  });
});
