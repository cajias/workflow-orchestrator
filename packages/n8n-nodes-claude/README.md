# n8n-nodes-claude

Custom n8n nodes for Claude AI and MCP (Model Context Protocol) integration.

## Nodes

### Claude Agent

Send messages to Claude AI via the Anthropic API.

**Features:**

- Multiple Claude models (Claude 3.5 Sonnet, Claude 3.5 Haiku, Claude 3 Opus, etc.)
- System message support for guiding Claude's behavior
- Configurable parameters (max tokens, temperature, top-p)
- Full response metadata including usage statistics

**Configuration:**

1. Add your Anthropic API key in the credentials
2. Select the model you want to use
3. Enter your prompt
4. Optionally configure system message and advanced options

### MCP Tool

Execute tools from MCP (Model Context Protocol) servers.

**Features:**

- Connect to any MCP server via HTTP
- Execute any tool with custom arguments
- JSON-RPC 2.0 compliant
- Configurable timeout

**Configuration:**

1. Add your MCP server URL in the credentials
2. Enter the tool name to execute
3. Provide arguments as JSON

## Installation

### For Development (Docker)

The nodes are automatically mounted into n8n via Docker Compose:

```yaml
volumes:
  - ./packages/n8n-nodes-claude:/home/node/.n8n/custom:ro
```

After making changes, rebuild and restart n8n:

```bash
cd packages/n8n-nodes-claude
npm run build
docker compose restart n8n
```

### For Production

1. Build the package:

   ```bash
   npm install
   npm run build
   ```

2. Copy to n8n's custom nodes directory or install as an npm package.

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Watch mode
npm run dev

# Lint
npm run lint
```

## Credentials

### Claude API

Two authentication methods are supported:

#### Option 1: Environment Variable (Recommended for Docker/CI)

Set the `CLAUDE_CODE_OAUTH_TOKEN` environment variable to use your Claude Pro/Max subscription:

```bash
# Generate the token
claude setup-token

# Set in your .env file or environment
export CLAUDE_CODE_OAUTH_TOKEN=claude-code-token-xxx
```

When this environment variable is set, the Claude Agent node will use it automatically without requiring any credential configuration in n8n.

#### Option 2: n8n Credentials UI

Configure credentials directly in n8n:

- **OAuth Token (Subscription)**: Token from `claude setup-token` command - uses your Claude Pro/Max subscription
- **API Key (Pay-per-token)**: API key from <https://console.anthropic.com/> with pay-per-token billing
- **Base URL** (optional): Override the API endpoint (default: <https://api.anthropic.com>)

Authentication priority: Environment variable > OAuth Token > API Key

### MCP Server API

- **Server URL** (required): The URL of your MCP server endpoint
- **API Key** (optional): For authenticated MCP servers

## Example Workflows

### Basic Claude Chat

1. Add a "Manual Trigger" node
2. Add a "Claude Agent" node
3. Configure credentials and enter a prompt
4. Execute the workflow

### MCP Tool Execution

1. Add a "Manual Trigger" node
2. Add an "MCP Tool" node
3. Configure the MCP server URL
4. Enter the tool name and arguments
5. Execute the workflow

## Structure

```text
packages/n8n-nodes-claude/
├── package.json                    # Node package metadata
├── tsconfig.json                   # TypeScript configuration
├── README.md                       # This file
├── nodes/
│   ├── ClaudeAgent/
│   │   ├── ClaudeAgent.node.ts    # Claude Agent node implementation
│   │   └── claude.svg             # Node icon
│   └── McpTool/
│       ├── McpTool.node.ts        # MCP Tool node implementation
│       └── mcp.svg                # Node icon
└── credentials/
    ├── ClaudeApi.credentials.ts   # Claude API credentials
    └── McpServerApi.credentials.ts # MCP Server credentials
```

## Resources

- [n8n Custom Nodes Documentation](https://docs.n8n.io/integrations/creating-nodes/)
- [Anthropic API Documentation](https://docs.anthropic.com/)
- [Model Context Protocol](https://modelcontextprotocol.io/)

## License

MIT
