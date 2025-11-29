/**
 * WebSocket message handler
 *
 * Based on claude-agent-server by dzhng
 * https://github.com/dzhng/claude-agent-server
 */
import type { query, SDKUserMessage } from '@anthropic-ai/claude-agent-sdk';
import type { ServerWebSocket } from 'bun';

import type { WSInputMessage, WSOutputMessage } from './message-types';

export interface MessageHandlerContext {
  messageQueue: SDKUserMessage[];
  // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
  getActiveStream: () => ReturnType<typeof query> | null;
}

export function handleMessage(
  ws: ServerWebSocket,
  message: string | Buffer,
  context: MessageHandlerContext
): void {
  try {
    const input = JSON.parse(message.toString()) as WSInputMessage;
    const { messageQueue, getActiveStream } = context;

    if (input.type === 'user_message') {
      messageQueue.push(input.data);
    } else if (input.type === 'interrupt') {
      getActiveStream()?.interrupt();
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const output: WSOutputMessage = {
      type: 'error',
      error: `Invalid message format: ${errorMessage}`,
    };
    ws.send(JSON.stringify(output));
  }
}
