import { useEffect, useRef, useState } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import '@xterm/xterm/css/xterm.css';

interface AgentTerminalProps {
  workflowId: string;
  apiUrl?: string;
}

type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error';

interface AgentMessage {
  type: string;
  data?: {
    type: string;
    message: unknown;
  };
  sessionId?: string;
  error?: string;
}

export function AgentTerminal({
  workflowId,
  apiUrl = 'http://localhost:3000',
}: AgentTerminalProps) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const [terminal, setTerminal] = useState<Terminal | null>(null);
  const [fitAddon, setFitAddon] = useState<FitAddon | null>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const [sessionId, setSessionId] = useState<string>('');

  // Initialize terminal
  useEffect(() => {
    if (!terminalRef.current) return;

    const term = new Terminal({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'Menlo, Monaco, "Courier New", monospace',
      theme: {
        background: '#1e1e1e',
        foreground: '#d4d4d4',
        cursor: '#ffffff',
        black: '#000000',
        red: '#cd3131',
        green: '#0dbc79',
        yellow: '#e5e510',
        blue: '#2472c8',
        magenta: '#bc3fbc',
        cyan: '#11a8cd',
        white: '#e5e5e5',
        brightBlack: '#666666',
        brightRed: '#f14c4c',
        brightGreen: '#23d18b',
        brightYellow: '#f5f543',
        brightBlue: '#3b8eea',
        brightMagenta: '#d670d6',
        brightCyan: '#29b8db',
        brightWhite: '#e5e5e5',
      },
      cols: 80,
      rows: 24,
    });

    const fit = new FitAddon();
    const webLinks = new WebLinksAddon();

    term.loadAddon(fit);
    term.loadAddon(webLinks);
    term.open(terminalRef.current);

    fit.fit();

    // Handle terminal input
    term.onData((data) => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: 'user_input',
            message: data,
          })
        );
      }
    });

    setTerminal(term);
    setFitAddon(fit);

    return () => {
      term.dispose();
    };
  }, [ws]);

  // Handle window resize
  useEffect(() => {
    if (!fitAddon) return;

    const handleResize = () => {
      fitAddon.fit();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [fitAddon]);

  // WebSocket connection
  useEffect(() => {
    if (!terminal) return;

    const wsUrl = apiUrl.replace(/^http/, 'ws');
    const socket = new WebSocket(`${wsUrl}/agent/${workflowId}/ws`);

    setConnectionState('connecting');
    terminal.writeln('\x1b[33mConnecting to agent...\x1b[0m');

    socket.onopen = () => {
      setConnectionState('connected');
    };

    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(String(event.data)) as AgentMessage;

        switch (msg.type) {
          case 'connected':
            setConnectionState('connected');
            setSessionId(msg.sessionId || '');
            terminal.writeln(`\x1b[32mConnected to agent session: ${msg.sessionId}\x1b[0m`);
            terminal.writeln('');
            break;

          case 'message':
            if (msg.data) {
              // Handle different message types from the agent
              if (msg.data.type === 'assistant') {
                const message = JSON.stringify(msg.data.message, null, 2);
                terminal.writeln(`\x1b[36m[Agent]\x1b[0m ${message}`);
              } else {
                terminal.writeln(JSON.stringify(msg.data, null, 2));
              }
            }
            break;

          case 'error':
            setConnectionState('error');
            terminal.writeln(`\x1b[31mError: ${msg.error}\x1b[0m`);
            break;

          case 'disconnected':
            setConnectionState('disconnected');
            terminal.writeln('\x1b[33mDisconnected from agent\x1b[0m');
            break;

          default:
            terminal.writeln(JSON.stringify(msg, null, 2));
        }
      } catch (error) {
        terminal.writeln(`\x1b[31mFailed to parse message: ${String(error)}\x1b[0m`);
      }
    };

    socket.onerror = () => {
      setConnectionState('error');
      terminal.writeln('\x1b[31mWebSocket error occurred\x1b[0m');
    };

    socket.onclose = () => {
      setConnectionState('disconnected');
      terminal.writeln('\x1b[33mConnection closed\x1b[0m');
    };

    setWs(socket);

    return () => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, [terminal, workflowId, apiUrl]);

  const handleClear = () => {
    if (terminal) {
      terminal.clear();
    }
  };

  const handleReconnect = () => {
    if (ws) {
      ws.close();
    }
    // The useEffect will create a new connection
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 12px',
          backgroundColor: '#2d2d30',
          borderBottom: '1px solid #3e3e42',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ color: '#cccccc', fontSize: '14px' }}>Agent Terminal</span>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor:
                  connectionState === 'connected'
                    ? '#4ec9b0'
                    : connectionState === 'connecting'
                      ? '#ce9178'
                      : connectionState === 'error'
                        ? '#f48771'
                        : '#858585',
              }}
            />
            <span style={{ color: '#858585', fontSize: '12px' }}>{connectionState}</span>
          </div>
          {sessionId && (
            <span style={{ color: '#858585', fontSize: '12px' }}>
              Session: {sessionId.slice(0, 8)}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={handleClear}
            style={{
              padding: '4px 12px',
              fontSize: '12px',
              backgroundColor: '#3e3e42',
              color: '#cccccc',
              border: 'none',
              borderRadius: '2px',
              cursor: 'pointer',
            }}
            type="button"
          >
            Clear
          </button>
          {connectionState !== 'connected' && (
            <button
              onClick={handleReconnect}
              style={{
                padding: '4px 12px',
                fontSize: '12px',
                backgroundColor: '#0e639c',
                color: '#ffffff',
                border: 'none',
                borderRadius: '2px',
                cursor: 'pointer',
              }}
              type="button"
            >
              Reconnect
            </button>
          )}
        </div>
      </div>
      <div
        ref={terminalRef}
        style={{
          flex: 1,
          padding: '8px',
          backgroundColor: '#1e1e1e',
        }}
      />
    </div>
  );
}
