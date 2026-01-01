# n8n Setup Documentation

This document describes the n8n integration for local development with the Workflow Orchestrator.

## Overview

n8n is a workflow automation platform that has been integrated into the docker-compose stack. It runs alongside the existing Temporal-based orchestration services and can be used for visual workflow design and execution.

## Architecture

### Services

- **n8n-postgres**: PostgreSQL database (port 5433) for n8n data persistence
- **n8n**: n8n application server (port 5678) with custom nodes support

### Data Persistence

- `n8n-postgres` volume: PostgreSQL data for workflows, credentials, and execution history
- `n8n-data` volume: n8n application data and settings
- `./packages/n8n-nodes-claude` mounted to `/home/node/.n8n/custom` for custom node development

## Quick Start

### 1. Start n8n Services

Start only n8n and its database:

```bash
docker compose up -d n8n-postgres n8n
```

Or start all services:

```bash
docker compose up -d
```

### 2. Access n8n

Open your browser and navigate to:

```text
http://localhost:5678
```

### 3. Login

Default credentials (from `.env` file):

- **Username**: `admin`
- **Password**: `admin`

> **Security Note**: Change these credentials in production environments!

## Configuration

### Environment Variables

All n8n configuration is managed through environment variables in the `.env` file:

```bash
# n8n PostgreSQL Database
N8N_POSTGRES_USER=n8n
N8N_POSTGRES_PASSWORD=n8n
N8N_POSTGRES_DB=n8n

# n8n Basic Authentication
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=admin

# Optional: Advanced Configuration
# N8N_HOST=localhost
# N8N_PROTOCOL=http
# N8N_WEBHOOK_URL=http://localhost:5678/
# N8N_TIMEZONE=America/New_York
```

### Custom Nodes Development

Custom n8n nodes can be developed in the `./packages/n8n-nodes-claude` directory. This directory is mounted as read-only into the n8n container.

#### Directory Structure

```text
packages/n8n-nodes-claude/
├── package.json          # Node package metadata
├── README.md            # Documentation
├── nodes/               # Custom node implementations (create as needed)
└── credentials/         # Custom credential types (create as needed)
```

#### Developing Custom Nodes

1. Add your node TypeScript files to `packages/n8n-nodes-claude/nodes/`
2. Add credentials to `packages/n8n-nodes-claude/credentials/` if needed
3. Build your nodes (compile TypeScript to JavaScript)
4. Restart n8n to load the changes:

   ```bash
   docker compose restart n8n
   ```

5. Your custom nodes will appear in the n8n UI

#### Example Node Structure

```typescript
// packages/n8n-nodes-claude/nodes/ClaudeCode.node.ts
import {
  INodeType,
  INodeTypeDescription,
  INodeExecutionData,
  IExecuteFunctions,
} from 'n8n-workflow';

export class ClaudeCode implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Claude Code',
    name: 'claudeCode',
    group: ['transform'],
    version: 1,
    description: 'Execute Claude Code tasks',
    defaults: {
      name: 'Claude Code',
    },
    inputs: ['main'],
    outputs: ['main'],
    properties: [
      // Node properties here
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    // Node execution logic here
    return [[]];
  }
}
```

## Integration with Temporal

n8n runs alongside the existing Temporal orchestration system. Both systems are independent but can be integrated:

### Use Cases

1. **Visual Workflow Design**: Use n8n for rapid prototyping and visual workflow design
2. **Temporal Execution**: Use Temporal for production workflows requiring durable execution guarantees
3. **Hybrid Approach**: Design workflows in n8n, export definitions, and implement in Temporal

### API Integration

n8n can trigger Temporal workflows via HTTP:

```javascript
// In n8n HTTP Request Node
POST http://api:3002/workflows/start
{
  "workflowType": "agent-task",
  "input": {
    "task": "...",
    "repository": "..."
  }
}
```

## Database Access

### n8n PostgreSQL

The n8n database runs on a separate PostgreSQL instance to avoid conflicts with Temporal.

- **Host**: `n8n-postgres`
- **Port**: `5432` (internal) / `5433` (host)
- **Database**: `n8n`
- **User**: `n8n`
- **Password**: `n8n`

### Connecting to the Database

```bash
# From host
psql -h localhost -p 5433 -U n8n -d n8n

# From another container
psql -h n8n-postgres -p 5432 -U n8n -d n8n
```

## Troubleshooting

### Service Not Starting

Check logs:

```bash
docker compose logs n8n
docker compose logs n8n-postgres
```

### Database Connection Issues

Verify PostgreSQL is healthy:

```bash
docker compose ps n8n-postgres
```

Check database connectivity:

```bash
docker compose exec n8n-postgres psql -U n8n -d n8n -c "SELECT 1;"
```

### Custom Nodes Not Loading

1. Verify the directory is mounted:

   ```bash
   docker compose exec n8n ls -la /home/node/.n8n/custom/
   ```

2. Check n8n logs for errors:

   ```bash
   docker compose logs n8n | grep -i custom
   ```

3. Ensure your package.json has the correct structure:

   ```json
   {
     "name": "n8n-nodes-claude",
     "n8n": {
       "n8nNodesApiVersion": 1,
       "credentials": [],
       "nodes": ["dist/nodes/MyNode.node.js"]
     }
   }
   ```

### Port Conflicts

If port 5678 is already in use, modify `docker-compose.yml`:

```yaml
n8n:
  ports:
    - '5679:5678' # Change host port
```

## Upgrading n8n

The n8n image is set to `latest`. To upgrade:

```bash
# Pull latest image
docker compose pull n8n

# Recreate container
docker compose up -d n8n
```

Database migrations will run automatically on startup.

## Production Considerations

### Security

1. **Change Default Credentials**: Update `N8N_BASIC_AUTH_USER` and `N8N_BASIC_AUTH_PASSWORD`
2. **Use HTTPS**: Configure `N8N_PROTOCOL=https` and set up SSL termination
3. **Secure Database**: Use strong passwords and restrict network access
4. **Environment Variables**: Store sensitive values in a secure secrets manager

### Performance

1. **Database**: Consider using a dedicated PostgreSQL instance
2. **Scaling**: n8n can run in queue mode for horizontal scaling
3. **Resource Limits**: Set appropriate CPU/memory limits in docker-compose.yml

### Backups

Backup the PostgreSQL database regularly:

```bash
docker compose exec n8n-postgres pg_dump -U n8n n8n > n8n_backup.sql
```

## Resources

- [n8n Documentation](https://docs.n8n.io/)
- [n8n Custom Nodes](https://docs.n8n.io/integrations/creating-nodes/)
- [n8n Community Forum](https://community.n8n.io/)
- [n8n GitHub](https://github.com/n8n-io/n8n)

## Related Documentation

- [System Architecture](./architecture/system-architecture-v2.md)
- [Temporal Orchestration](./architecture/temporal-orchestration-architecture.md)
- [API Documentation](./api/README.md)
