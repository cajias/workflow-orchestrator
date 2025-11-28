/**
 * Agent Client
 *
 * TypeScript client for connecting to the agent runtime via WebSocket.
 * Provides methods for sending messages, receiving responses, and interrupting.
 */
import { WebSocket, type RawData } from 'ws';

import type {
  AgentClientEvent,
  AgentClientEventHandler,
  AgentClientOptions,
  AgentConfig,
  SDKUserMessage,
  WSInputMessage,
  WSOutputMessage,
} from './types';

export class AgentClient {
  private ws: WebSocket | null = null;
  private options: Required<AgentClientOptions>;
  private handlers: Set<AgentClientEventHandler> = new Set();
  private reconnectAttempts = 0;
  private isConnecting = false;

  constructor(options: AgentClientOptions) {
    this.options = {
      url: options.url,
      autoReconnect: options.autoReconnect ?? false,
      reconnectDelay: options.reconnectDelay ?? 1000,
      maxReconnectAttempts: options.maxReconnectAttempts ?? 5,
    };
  }

  /**
   * Connect to the agent runtime
   */
  async connect(): Promise<void> {
    if (this.ws !== null && this.ws.readyState === WebSocket.OPEN) {
      return;
    }

    if (this.isConnecting) {
      return;
    }

    this.isConnecting = true;

    return new Promise((resolve, reject) => {
      const wsUrl = this.options.url.replace(/^http/, 'ws') + '/ws';
      const socket = new WebSocket(wsUrl);
      this.ws = socket;

      socket.on('open', () => {
        this.isConnecting = false;
        this.reconnectAttempts = 0;
      });

      socket.on('message', (data: RawData) => {
        try {
          const stringData = Buffer.isBuffer(data) ? data.toString('utf-8') : String(data);
          const message = JSON.parse(stringData) as WSOutputMessage;
          this.handleMessage(message, resolve);
        } catch {
          this.emit({ type: 'error', error: 'Failed to parse message' });
        }
      });

      socket.on('close', () => {
        this.isConnecting = false;
        this.emit({ type: 'disconnected' });
        this.maybeReconnect();
      });

      socket.on('error', (err: Error) => {
        this.isConnecting = false;
        const error = err.message;
        this.emit({ type: 'error', error });
        reject(new Error(error));
      });
    });
  }

  /**
   * Disconnect from the agent runtime
   */
  disconnect(): void {
    this.options.autoReconnect = false;
    if (this.ws !== null) {
      this.ws.close();
      this.ws = null;
    }
  }

  /**
   * Configure the agent before sending messages
   */
  async configure(config: AgentConfig): Promise<void> {
    const httpUrl = this.options.url.replace(/^ws/, 'http');
    const response = await globalThis.fetch(`${httpUrl}/config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new Error(`Failed to configure agent: ${response.statusText}`);
    }
  }

  /**
   * Send a user message to the agent
   */
  send(content: string, sessionId?: string): void {
    if (this.ws === null || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('Not connected');
    }

    const userMessage: SDKUserMessage = {
      type: 'user',
      ...(sessionId && { session_id: sessionId }),
      message: {
        role: 'user',
        content,
      },
    };

    const message: WSInputMessage = {
      type: 'user_message',
      data: userMessage,
    };

    this.ws.send(JSON.stringify(message));
  }

  /**
   * Interrupt the current agent execution
   */
  interrupt(): void {
    if (this.ws === null || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('Not connected');
    }

    const message: WSInputMessage = { type: 'interrupt' };
    this.ws.send(JSON.stringify(message));
  }

  /**
   * Subscribe to agent events
   */
  onEvent(handler: AgentClientEventHandler): () => void {
    this.handlers.add(handler);
    return () => {
      this.handlers.delete(handler);
    };
  }

  /**
   * Check if connected
   */
  get isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  private handleMessage(message: WSOutputMessage, onConnected?: () => void): void {
    switch (message.type) {
      case 'connected':
        this.emit({ type: 'connected' });
        onConnected?.();
        break;
      case 'sdk_message':
        this.emit({ type: 'message', data: message.data });
        break;
      case 'info':
        this.emit({ type: 'info', data: message.data });
        break;
      case 'error':
        this.emit({ type: 'error', error: message.error });
        break;
    }
  }

  private emit(event: AgentClientEvent): void {
    for (const handler of this.handlers) {
      try {
        handler(event);
      } catch {
        // Ignore handler errors
      }
    }
  }

  private maybeReconnect(): void {
    if (!this.options.autoReconnect) return;
    if (this.reconnectAttempts >= this.options.maxReconnectAttempts) return;

    this.reconnectAttempts++;
    setTimeout(() => {
      this.connect().catch(() => {
        // Reconnect failed, will try again
      });
    }, this.options.reconnectDelay);
  }
}
