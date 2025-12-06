/**
 * WebSocket message handler
 *
 * Based on claude-agent-server by dzhng
 * https://github.com/dzhng/claude-agent-server
 */
import type { ServerWebSocket } from 'bun';

import type { AgentStream, SDKUserMessage } from './agent-sdk-types';
import type { WSInputMessage, WSOutputMessage } from './message-types';

export interface MessageHandlerContext {
  messageQueue: SDKUserMessage[];
  getActiveStream: () => AgentStream | null;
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
