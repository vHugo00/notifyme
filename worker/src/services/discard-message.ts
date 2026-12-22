import { Logger } from '@nestjs/common';
import type { Channel, ConsumeMessage } from 'amqplib';

const logger = new Logger('discardMessage');

export function discardMessage(
  channel: Channel,
  message: ConsumeMessage,
  error: unknown,
) {
  logger.error('Could not process the message.', error);

  try {
    channel.nack(message, false, false);
  } catch (nackError) {
    logger.warn(`The channel is closed: ${String(nackError)}`);
  }
}
