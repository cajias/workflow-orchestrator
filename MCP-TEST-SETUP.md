# MCP Server Configuration for E2E Testing

This document explains how MCP (Model Context Protocol) servers are configured for E2E testing in the Workflow Orchestrator.

## Overview

The Workflow Orchestrator UI includes an MCP Tree View that displays available MCP
servers and their tools. To test this functionality, E2E tests need access to real
MCP servers.

## Architecture

```text
┌─────────────────┐
│  E2E Test       │
│  (Playwright)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Web Frontend   │
│  (React)        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  API Server     │──► docker mcp server ls
│  (Node.js)      │──► docker mcp tools ls
└────────┬────────┘
         │
         ▼ (Docker socket)
┌─────────────────┐
│  Docker Engine  │
│  + MCP Servers  │
└─────────────────┘
```

## How It Works

### 1. Host MCP Configuration

Docker Desktop includes MCP server support via the `docker mcp` CLI:

```bash
# List available MCP servers
docker mcp server ls

# List all MCP tools
docker mcp tools ls

# Inspect a specific tool
docker mcp tools inspect <tool-name>
```

The host system has MCP servers pre-configured (github-official, notion, playwright).

### 2. API Server Integration

The API server (`apps/api`) uses the `docker mcp` command to fetch MCP data:

**File: `apps/api/src/utils/mcp-parser.ts`**

- Executes `docker mcp` commands
- Parses CLI output into structured JSON
- Groups tools by server

**File: `apps/api/src/routes/mcp.ts`**

- `GET /mcp/servers` - Lists all MCP servers
- `GET /mcp/tools` - Lists all tools grouped by server
- `GET /mcp/tools/:name` - Gets tool details

### 3. Docker Compose Test Configuration

**File: `docker-compose.test.yml`**

This test-specific override mounts the Docker socket into the API container:

```yaml
services:
  api:
    volumes:
      # Mount Docker socket to enable `docker mcp` commands
      - /var/run/docker.sock:/var/run/docker.sock:ro
```

**File: `apps/api/Dockerfile`**

The API Dockerfile installs the Docker CLI:

```dockerfile
# Install Docker CLI for MCP integration
RUN apk add --no-cache docker-cli
```

### 4. E2E Test Execution

**File: `apps/e2e/support/docker-hooks.ts`**

E2E tests start Docker Compose with the test override:

```bash
docker compose -f docker-compose.yml -f docker-compose.test.yml up -d --build
```

This gives the API container access to:

- Docker socket (read-only)
- `docker mcp` CLI commands
- MCP servers configured on the host

## Running E2E Tests with MCP

### Prerequisites

1. **Docker Desktop** installed and running
2. **MCP servers** configured on your host (automatic with Docker Desktop)
3. **Docker socket** accessible at `/var/run/docker.sock`

Verify MCP is available:

```bash
docker mcp server ls
```

You should see output like:

```text
MCP Servers (3 enabled)

NAME                OAUTH    SECRETS    CONFIG    DESCRIPTION
github-official     ✓ done   ✓ done     -         Official GitHub MCP Server
notion              -        ✓ done     -         Official Notion MCP Server
playwright          -        -          -         Playwright MCP server
```

### Run Tests

```bash
# Full E2E tests (starts Docker Compose automatically)
npm run e2e

# UI-only tests (requires dev server running)
npm run dev  # In one terminal
npm run e2e:ui  # In another terminal
```

### Test Scenarios

**File: `apps/e2e/features/workflow-editor-phase2.feature`**

MCP-related scenarios:

- `@mcp-tree` - MCP Tree View is visible in left sidebar
- `@mcp-tree` - MCP Tree shows loading state initially
- `@mcp-tree @happy-path` - MCP servers are listed and can be expanded
- `@mcp-tree` - Search filters MCP tools

**File: `apps/e2e/step-definitions/workflow-editor-phase2.steps.ts`**

Key step definition:

```typescript
Given('MCP servers have loaded', async function () {
  // Waits for MCP data to load
  // Checks for servers or empty state
  // Logs number of servers found
});
```

## Adding More Test MCP Servers

### Option 1: Use Existing Docker MCP Servers

Docker Desktop comes with pre-configured MCP servers. No additional setup needed.

### Option 2: Add Custom MCP Server

If you need a custom MCP server for testing:

1. Configure the server using Docker Desktop settings
2. Or use `docker mcp client connect` to add a new server
3. Restart E2E tests - new server will be automatically available

### Option 3: Mock MCP Data (Future Enhancement)

For fully isolated tests, you could create a mock MCP server:

**File: `apps/api/src/utils/mcp-mock.ts`** (not implemented yet)

```typescript
export const mockMcpServers = [
  {
    name: 'test-server',
    description: 'Test MCP Server',
    oauth: false,
    secrets: false,
    config: false,
    enabled: true,
  },
];

export const mockMcpTools = [
  {
    name: 'test_tool',
    server: 'test-server',
    description: 'A test tool',
  },
];
```

Then update `apps/api/src/routes/mcp.ts` to use mock data when `NODE_ENV=test`.

## Troubleshooting

### "Docker MCP CLI not found"

**Symptom:** API returns 503 error with message "Docker MCP CLI is not available"

**Solutions:**

1. **Check Docker is installed:**

   ```bash
   docker --version
   ```

2. **Check API container has Docker CLI:**

   ```bash
   docker compose exec api docker --version
   ```

3. **Rebuild API container:**

   ```bash
   docker compose -f docker-compose.yml -f docker-compose.test.yml up -d --build api
   ```

### "No MCP servers available"

**Symptom:** UI shows empty state "No MCP servers available"

**Solutions:**

1. **Check host MCP servers:**

   ```bash
   docker mcp server ls
   ```

2. **Check API can access Docker socket:**

   ```bash
   docker compose exec api ls -la /var/run/docker.sock
   ```

3. **Check API can run MCP commands:**

   ```bash
   docker compose exec api docker mcp server ls
   ```

### E2E tests skip MCP scenarios

**Symptom:** MCP tests show as "pending" or "skipped"

**Expected Behavior:** When MCP servers are not available, tests gracefully skip
with a warning:

```text
⚠️  No MCP servers configured. Skipping MCP expansion test.
```

**To Run Tests:** Ensure Docker Compose is started with test configuration (see above).

## Implementation Files

### Created/Modified Files

1. **docker-compose.test.yml** - Test-specific Docker Compose override
   - Mounts Docker socket into API container
   - Sets test environment variables

2. **apps/api/Dockerfile** - Updated to install Docker CLI
   - Adds `docker-cli` package
   - Enables `docker mcp` commands

3. **apps/e2e/support/docker-hooks.ts** - Updated to use test compose file
   - Uses `-f docker-compose.yml -f docker-compose.test.yml`
   - Rebuilds containers with `--build`

4. **apps/e2e/step-definitions/workflow-editor-phase2.steps.ts** - Updated MCP steps
   - Gracefully handles missing MCP servers
   - Logs server count for debugging
   - Returns 'pending' when servers unavailable

5. **MCP-TEST-SETUP.md** - This documentation file

### Existing Files (Reference)

- **apps/api/src/utils/mcp-parser.ts** - Parses `docker mcp` CLI output
- **apps/api/src/routes/mcp.ts** - MCP API endpoints
- **apps/web/src/components/editor/McpTreeView.tsx** - MCP Tree View UI
- **apps/web/src/hooks/useMcpData.ts** - React hook to fetch MCP data

## Security Considerations

### Docker Socket Access

The test configuration mounts the Docker socket as **read-only** (`:ro`):

```yaml
- /var/run/docker.sock:/var/run/docker.sock:ro
```

This limits security risk by:

- Preventing container from starting/stopping other containers
- Only allowing inspection commands
- Restricting to MCP CLI operations

### Production Deployment

**Important:** The test configuration is NOT used in production. Production deployments should:

- NOT mount the Docker socket
- Use a dedicated MCP Gateway service
- Implement proper authentication/authorization
- Follow principle of least privilege

## Future Enhancements

1. **Mock MCP Server** - For fully isolated tests without Docker dependency
2. **MCP Gateway Service** - Dedicated service for MCP integration (no Docker socket)
3. **MCP Server Health Checks** - Verify servers are accessible before tests
4. **Dynamic Server Configuration** - Load test servers from config file
5. **CI/CD Integration** - Ensure MCP tests run in CI pipeline

## References

- [Docker MCP Documentation](https://docs.docker.com/mcp/)
- [Model Context Protocol Specification](https://modelcontextprotocol.io/)
- [Workflow Orchestrator Architecture](docs/architecture/system-architecture-v2.md)
- [E2E Test README](apps/e2e/README.md)
