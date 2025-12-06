/**
 * Agent Client
 *
 * TypeScript client for connecting to the agent runtime via WebSocket.
 * Provides methods for sending messages, receiving responses, and interrupting.
 */
import ReconnectingWebSocket from 'reconnecting-websocket';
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

type EventListener<T> = (data: T) => void;

interface TypedWebSocket {
  readonly readyState: number;
  send(data: string): void;
  close(): void;
  addEventListener(type: string, listener: (event: unknown) => void): void;
  removeEventListener(type: string, listener: (event: unknown) => void): void;
}

class TypedEventEmitter<Events extends Record<string, unknown>> {
  private listeners: Map<keyof Events, Set<EventListener<unknown>>> = new Map();
  private wildcardListeners: Set<(type: keyof Events, data: unknown) => void> = new Set();

  on<K extends keyof Events>(event: K, listener: EventListener<Events[K]>): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.add(listener as unknown as EventListener<unknown>);
    }
  }

  onAny(listener: (type: keyof Events, data: unknown) => void): void {
    this.wildcardListeners.add(listener);
  }

  off<K extends keyof Events>(event: K, listener: EventListener<Events[K]>): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(listener as unknown as EventListener<unknown>);
    }
  }

  offAny(listener: (type: keyof Events, data: unknown) => void): void {
    this.wildcardListeners.delete(listener);
  }

  emit<K extends keyof Events>(event: K, data: Events[K]): void {
    this.listeners.get(event)?.forEach((listener) => listener(data));
    this.wildcardListeners.forEach((listener) => listener(event, data));
  }
}

export class AgentClient {
  private ws: TypedWebSocket | null;
  private options: Required<AgentClientOptions>;
  private emitter: TypedEventEmitter<ClientEvents>;

  constructor(options: AgentClientOptions) {
    this.ws = null;
    this.emitter = new TypedEventEmitter<ClientEvents>();
    this.options = {
      url: options.url,
      autoReconnect: options.autoReconnect ?? false,
      reconnectDelay: options.reconnectDelay ?? 1000,
      maxReconnectAttempts: options.maxReconnectAttempts ?? 5,
    };
  }

  /**
   * Connect to the agent runtime
   * @param timeoutMs Connection timeout in milliseconds (default: 30000)
   */
  async connect(timeoutMs = 30000): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return;
    }

    return new Promise((resolve, reject) => {
      const wsUrl = this.options.url.replace(/^http/, 'ws') + '/ws';
      this.ws = this.createWebSocket(wsUrl);

      const connectionState = { isResolved: false };
      const timeoutId = this.setupConnectionTimeout(timeoutMs, connectionState, reject);
      const cleanup = this.createCleanupHandler(timeoutId);

      this.attachEventListeners(this.ws, connectionState, cleanup, resolve, reject);
    });
  }

  private createWebSocket(wsUrl: string): TypedWebSocket {
    type WebSocketConstructor = new (
      url: string,
      protocols?: string | string[]
    ) => globalThis.WebSocket;

    const ws = new ReconnectingWebSocket(wsUrl, [], {
      WebSocket: WebSocket as unknown as WebSocketConstructor,
      maxRetries: this.options.autoReconnect ? this.options.maxReconnectAttempts : 0,
      minReconnectionDelay: this.options.reconnectDelay,
      maxReconnectionDelay: this.options.reconnectDelay * 10,
      reconnectionDelayGrowFactor: 1.5,
      connectionTimeout: 5000,
    });

    return ws as unknown as TypedWebSocket;
  }

  private setupConnectionTimeout(
    timeoutMs: number,
    state: { isResolved: boolean },
    reject: (reason: Error) => void
  ): ReturnType<typeof setTimeout> {
    return setTimeout(() => {
      if (!state.isResolved) {
        state.isResolved = true;
        this.cleanupConnectionError();
        reject(new Error('Connection timeout'));
      }
    }, timeoutMs);
  }

  private createCleanupHandler(timeoutId: ReturnType<typeof setTimeout>): () => void {
    return () => {
      clearTimeout(timeoutId);
      this.cleanupConnectionError();
    };
  }

  private cleanupConnectionError(): void {
    // Placeholder for cleanup - actual listener removed in attachEventListeners
  }

  private attachEventListeners(
    ws: TypedWebSocket,
    state: { isResolved: boolean },
    cleanup: () => void,
    resolve: () => void,
    reject: (reason: Error) => void
  ): void {
    const onMessage = (event: unknown): void => {
      try {
        const messageEvent = event as { data: string };
        const message = JSON.parse(messageEvent.data) as WSOutputMessage;
        this.handleMessage(message, () => {
          if (!state.isResolved) {
            state.isResolved = true;
            cleanup();
            resolve();
          }
        });
      } catch {
        this.emitter.emit('error', 'Failed to parse message');
      }
    };

    const onClose = (): void => {
      this.emitter.emit('disconnected', undefined);
    };
    const onError = (event: unknown): void => {
      const errorEvent = event as { message?: string };
      this.emitter.emit('error', errorEvent.message || 'Connection error');
    };

    const onConnectionError = (event: unknown): void => {
      if (!state.isResolved) {
        state.isResolved = true;
        cleanup();
        ws.removeEventListener('error', onConnectionError);
        const errorEvent = event as { message?: string };
        this.emitter.emit('error', errorEvent.message || 'Connection error');
        reject(new Error(errorEvent.message || 'Connection error'));
      }
    };

    ws.addEventListener('message', onMessage);
    ws.addEventListener('close', onClose);
    ws.addEventListener('error', onError);
    ws.addEventListener('error', onConnectionError);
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
    const wrappedHandler = (type: keyof ClientEvents, data: unknown): void => {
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

    this.emitter.onAny(wrappedHandler);
    return () => this.emitter.offAny(wrappedHandler);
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
        this.emitter.emit('connected', undefined);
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
