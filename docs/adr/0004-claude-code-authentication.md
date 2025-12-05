# ADR-0004: Claude Code CLI Authentication via OAuth

## Status

Accepted

## Context

The Workflow Orchestrator needs to execute Claude Code instances to perform coding tasks. There are two primary
approaches for authenticating with Anthropic's API:

1. **Claude Agent SDK** - Programmatic API requiring explicit API keys with usage-based billing
2. **Claude Code CLI** - Interactive tool supporting OAuth authentication with Claude Pro/Max subscriptions

### Key Considerations

| Factor                | Agent SDK                     | Claude Code CLI               |
| --------------------- | ----------------------------- | ----------------------------- |
| Authentication        | API key (usage-based billing) | OAuth (subscription-based)    |
| Cost Model            | Per-token billing             | Included in subscription      |
| Credential Management | Manage API keys in secrets    | Mount `~/.claude` credentials |
| Docker Support        | Pass API key as env var       | Mount credentials volume      |
| Token Refresh         | Manual/N/A                    | Automatic via OAuth           |

### Problem Statement

Using API keys means:

- Additional costs on top of Claude Pro/Max subscriptions
- Managing API key rotation and secrets
- Different billing model for development vs production

Using subscriptions means:

- Leverage existing Claude Pro/Max plans
- No additional API costs
- Automatic token refresh via OAuth

## Decision

We will use **Claude Code CLI with OAuth authentication** instead of the Agent SDK with API keys.

### Authentication Flow

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                      Local Development                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. Developer runs: claude login                                            │
│     └─► Browser opens Anthropic OAuth                                       │
│     └─► User authenticates with Claude Pro/Max account                      │
│     └─► Credentials saved to ~/.claude/                                     │
│                                                                              │
│  2. Agent Runtime starts Claude Code:                                       │
│     └─► claude -p "prompt" --output-format stream-json                      │
│     └─► Uses credentials from ~/.claude/ automatically                      │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                      Docker / Production                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. Pre-authenticated credentials volume:                                   │
│     └─► Mount ~/.claude as read-only volume into container                  │
│     └─► Or use 3LO flow with headless authentication                        │
│                                                                              │
│  2. Container startup:                                                      │
│     └─► Claude Code CLI finds credentials in mounted volume                 │
│     └─► OAuth tokens refresh automatically                                  │
│                                                                              │
│  3. Docker Compose example:                                                 │
│     agent-runtime:                                                          │
│       volumes:                                                              │
│         - ~/.claude:/home/node/.claude:ro                                   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Three-Legged OAuth (3LO) for Headless Environments

For CI/CD or fully automated environments where browser-based OAuth isn't possible:

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                      3LO Headless Authentication                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Option A: Pre-authenticated Volume                                         │
│  ─────────────────────────────────────                                      │
│  1. Authenticate locally: claude login                                      │
│  2. Copy ~/.claude to secure storage (e.g., AWS Secrets Manager)           │
│  3. Mount credentials into container at runtime                             │
│                                                                              │
│  Option B: OAuth Device Flow (if supported)                                 │
│  ───────────────────────────────────────────                                │
│  1. Container starts and requests device code                               │
│  2. User visits URL and enters code                                         │
│  3. Container polls for token completion                                    │
│  4. Credentials saved to container's ~/.claude                              │
│                                                                              │
│  Option C: Service Account (future)                                         │
│  ────────────────────────────────────                                       │
│  1. Anthropic provides service account credentials                          │
│  2. No user interaction required                                            │
│  3. Tied to organization's Claude subscription                              │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Credential Storage

```text
~/.claude/
├── credentials.json    # OAuth tokens (access_token, refresh_token)
├── settings.json       # User preferences
└── ...
```

The Claude Code CLI handles:

- Token refresh before expiration
- Secure credential storage
- Session management

### Why Not Agent SDK?

| Reason                 | Explanation                                                            |
| ---------------------- | ---------------------------------------------------------------------- |
| **Cost**               | SDK requires API keys = per-token billing on top of subscription       |
| **Complexity**         | SDK requires API key management, rotation, and secrets infrastructure  |
| **Feature Parity**     | Claude Code CLI provides all needed features (streaming, tools, hooks) |
| **Subscription Value** | Users already pay for Claude Pro/Max; should leverage that investment  |

### Implementation

**Agent Runtime spawns Claude Code CLI:**

```typescript
import { spawn } from 'child_process';

function startClaudeSession(prompt: string, sessionId: string) {
  const claude = spawn(
    'claude',
    [
      '-p',
      prompt,
      '--output-format',
      'stream-json',
      '--allowedTools',
      'Read,Write,Edit,Bash,Grep,Glob',
    ],
    {
      env: {
        ...process.env,
        // No ANTHROPIC_API_KEY needed - uses ~/.claude credentials
      },
    }
  );

  // Stream stdout/stderr to WebSocket and Temporal
  claude.stdout.on('data', (chunk) => {
    broadcastToObservers(sessionId, chunk);
    sendToTemporal(sessionId, chunk);
  });

  return claude;
}
```

**Docker Compose (local development):**

```yaml
services:
  agent-runtime:
    build: ./apps/agent-runtime
    volumes:
      - ~/.claude:/home/node/.claude:ro # Mount OAuth credentials
    environment:
      - TEMPORAL_ADDRESS=temporal:7233
      # No ANTHROPIC_API_KEY - uses mounted credentials
```

## Consequences

### Positive

- **No additional API costs** - Uses existing Claude Pro/Max subscription
- **Simplified secrets management** - No API key rotation needed
- **Automatic token refresh** - OAuth handles credential lifecycle
- **Better developer experience** - Same auth as local `claude` CLI usage

### Negative

- **Requires Claude subscription** - Cannot use with API-only access
- **Credential volume mounting** - Need to manage credential files in production
- **Initial setup** - Users must run `claude login` before first use

### Neutral

- **Different from typical SDK patterns** - But aligns with Claude Code's design

## Migration

1. Remove `ANTHROPIC_API_KEY` references from documentation
2. Update QUICKSTART.md with `claude login` instructions
3. Update docker-compose.yml to mount credentials volume
4. Update AWS infrastructure to handle credential volumes instead of API key secrets

## References

- [Claude Code Documentation](https://docs.anthropic.com/en/docs/claude-code)
- [OAuth 2.0 Device Authorization Grant](https://datatracker.ietf.org/doc/html/rfc8628)
- [ADR-0003: Security Boundaries](./0003-security-boundaries.md)
- [Workflow UI Architecture](../design/workflow-ui-architecture.md)
