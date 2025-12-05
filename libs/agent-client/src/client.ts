/**
 * Agent Client
 *
 * TypeScript client for connecting to the agent runtime via WebSocket.
 * Provides methods for sending messages, receiving responses, and interrupting.
 */
import ReconnectingWebSocket, { ErrorEvent } from 'reconnecting-websocket';
import mitt, { Emitter, WildcardHandler } from 'mitt';
import { WebSocket } from 'ws';

import type {
  AgentClientEventHandler,
  AgentClientOptions,
  AgentConfig,
  SDKMessage,
  SDKUserMessage,
  WSInputMessage,
  WSOutputMessage,
} from './types';

type ClientEvents = {
  connected: undefined;
  disconnected: undefined;
  message: SDKMessage;
  info: string;
  error: string;
};

export class AgentClient {
  private ws: ReconnectingWebSocket | null = null;
  private options: Required<AgentClientOptions>;
  private emitter: Emitter<ClientEvents> = mitt<ClientEvents>();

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
    if (this.ws?.readyState === WebSocket.OPEN) {
      return;
    }

    return new Promise((resolve, reject) => {
      const wsUrl = this.options.url.replace(/^http/, 'ws') + '/ws';

      this.ws = new ReconnectingWebSocket(wsUrl, [], {
        WebSocket: WebSocket as unknown as new (
          url: string,
          protocols?: string | string[]
        ) => globalThis.WebSocket,
        maxRetries: this.options.autoReconnect ? this.options.maxReconnectAttempts : 0,
        minReconnectionDelay: this.options.reconnectDelay,
        maxReconnectionDelay: this.options.reconnectDelay * 10,
        reconnectionDelayGrowFactor: 1.5,
        connectionTimeout: 5000,
      });

      const onOpen = () => {
        // Wait for connected message before resolving
      };

      const onMessage = (event: MessageEvent) => {
        try {
          const message = JSON.parse(event.data as string) as WSOutputMessage;
          this.handleMessage(message, resolve);
        } catch {
          this.emitter.emit('error', 'Failed to parse message');
        }
      };

      const onClose = () => {
        this.emitter.emit('disconnected');
      };

      const onError = (event: ErrorEvent) => {
        this.emitter.emit('error', event.message || 'Connection error');
        reject(new Error(event.message || 'Connection error'));
      };

      this.ws.addEventListener('open', onOpen);
      this.ws.addEventListener('message', onMessage);
      this.ws.addEventListener('close', onClose);
      this.ws.addEventListener('error', onError);
    });
  }

  /**
   * Disconnect from the agent runtime
   */
  disconnect(): void {
    if (this.ws) {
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
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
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
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('Not connected');
    }

    const message: WSInputMessage = { type: 'interrupt' };
    this.ws.send(JSON.stringify(message));
  }

  /**
   * Subscribe to agent events
   */
  onEvent(handler: AgentClientEventHandler): () => void {
    const wrappedHandler: WildcardHandler<ClientEvents> = (
      type: keyof ClientEvents,
      data?: ClientEvents[keyof ClientEvents]
    ) => {
      try {
        if (type === 'connected') {
          handler({ type: 'connected' });
        } else if (type === 'disconnected') {
          handler({ type: 'disconnected' });
        } else if (type === 'message') {
          handler({ type: 'message', data: data as SDKMessage });
        } else if (type === 'info') {
          handler({ type: 'info', data: data as string });
        } else if (type === 'error') {
          handler({ type: 'error', error: data as string });
        }
      } catch {
        // Ignore handler errors to prevent propagation
      }
    };

    this.emitter.on('*', wrappedHandler);
    return () => this.emitter.off('*', wrappedHandler);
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
        this.emitter.emit('connected');
        onConnected?.();
        break;
      case 'sdk_message':
        this.emitter.emit('message', message.data);
        break;
      case 'info':
        this.emitter.emit('info', message.data);
        break;
      case 'error':
        this.emitter.emit('error', message.error);
        break;
    }
  }
}
