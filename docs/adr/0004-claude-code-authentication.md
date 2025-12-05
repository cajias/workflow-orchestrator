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

### Remote/Cloud Container Authentication

For remote containers (ECS, Kubernetes, cloud VMs) where you can't mount local `~/.claude`:

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                      Remote Container Authentication                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  RECOMMENDED: Long-lived OAuth Token                                        │
│  ────────────────────────────────────                                       │
│  1. On any machine with browser (once):                                     │
│     $ claude setup-token                                                    │
│     Output: claude-code-token-abc123...                                     │
│                                                                              │
│  2. Store token in secrets manager (AWS Secrets Manager, K8s Secret, etc)   │
│                                                                              │
│  3. Inject into container as environment variable:                          │
│     CLAUDE_CODE_OAUTH_TOKEN=claude-code-token-abc123...                     │
│                                                                              │
│  Benefits:                                                                  │
│  - Uses subscription (no API key billing)                                   │
│  - Long-lived (doesn't expire every 6 hours like auth.json)                │
│  - Works in any remote environment                                          │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                      Alternative: API Key Fallback                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  If OAuth token doesn't work, fall back to API key:                         │
│  ANTHROPIC_API_KEY=sk-ant-...                                               │
│                                                                              │
│  Note: This uses pay-per-token billing, not subscription.                   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Authentication Priority

Claude Code checks credentials in this order:

1. `CLAUDE_CODE_OAUTH_TOKEN` environment variable (subscription)
2. `ANTHROPIC_API_KEY` environment variable (pay-per-token)
3. `~/.claude/` credentials directory (subscription)

### Container Setup for Remote Deployment

```bash
# Step 1: Generate token (one-time, on any machine with browser)
claude setup-token
# Copy the output token

# Step 2: Store in secrets manager
aws secretsmanager create-secret \
  --name orchestrator/claude-oauth-token \
  --secret-string "claude-code-token-abc123..."

# Step 3: Pre-configure container to skip onboarding
mkdir -p ~/.config/claude-code
cat > ~/.claude.json << 'EOF'
{
  "hasCompletedOnboarding": true,
  "shiftEnterKeyBindingInstalled": true
}
EOF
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
        // Remote: CLAUDE_CODE_OAUTH_TOKEN from secrets manager
        // Local: Uses ~/.claude credentials automatically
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

**Kubernetes/ECS (remote deployment):**

```yaml
# Inject OAuth token from secrets manager
env:
  - name: CLAUDE_CODE_OAUTH_TOKEN
    valueFrom:
      secretKeyRef:
        name: claude-oauth
        key: token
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
4. For remote deployment:
   - Generate OAuth token via `claude setup-token`
   - Store in secrets manager (AWS Secrets Manager, K8s Secret)
   - Inject as `CLAUDE_CODE_OAUTH_TOKEN` environment variable

## References

- [Claude Code Documentation](https://docs.anthropic.com/en/docs/claude-code)
- [ADR-0003: Security Boundaries](./0003-security-boundaries.md)
- [Workflow UI Architecture](../design/workflow-ui-architecture.md)
