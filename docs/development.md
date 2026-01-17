# Development Guide

This guide covers contributing to Workflow Orchestrator.

## Prerequisites

- Node.js 18+
- Docker and Docker Compose
- Claude CLI installed
- Git

## Project Structure

```text
workflow-orchestrator/
├── packages/
│   └── n8n-nodes-claude/        # Claude bridge package
│       ├── src/
│       │   └── bridge.ts        # HTTP bridge server
│       ├── dist/                # Compiled output
│       ├── startup.sh           # Container entrypoint
│       └── package.json
├── docs/                        # Documentation (MkDocs)
├── .github/
│   └── workflows/               # CI/CD pipelines
├── docker-compose.yml           # Container orchestration
├── start-bridge.sh              # Host bridge launcher
├── package.json                 # Root package (workspaces)
└── .env                         # Local configuration
```

## Setting Up Development Environment

### 1. Clone and Install

```bash
git clone https://github.com/cajias/workflow-orchestrator.git
cd workflow-orchestrator
npm ci
```

### 2. Configure Environment

```bash
# Get Claude token
claude setup-token

# Create .env file
cat > .env << EOF
CLAUDE_CODE_OAUTH_TOKEN=your-token
N8N_BASIC_AUTH_USER=admin@localhost
N8N_BASIC_AUTH_PASSWORD=admin
EOF
```

### 3. Build the Bridge

```bash
cd packages/n8n-nodes-claude
npm run build
```

### 4. Start Development Services

```bash
# From root directory
npm run up
```

## Development Workflow

### Making Changes to the Bridge

1. Edit `packages/n8n-nodes-claude/src/bridge.ts`
2. Rebuild: `cd packages/n8n-nodes-claude && npm run build`
3. Restart the bridge: `npm run down && npm run up`

### Running Linters

```bash
# Run all linters
npm run lint

# Fix auto-fixable issues
npm run lint:fix

# Individual linters
npm run lint:md          # Markdown only
npm run lint:md:fix      # Fix markdown
```

### Code Formatting

```bash
# Check formatting
npm run format:check

# Fix formatting
npm run format
```

### Code Analysis

```bash
# Run all analyzers
npm run analyze

# Individual analyzers
npm run analyze:dead-code    # Find unused code (knip)
npm run analyze:deps         # Check dependencies (depcheck)
npm run analyze:security     # Security audit
```

## Code Standards

### TypeScript

- Strict mode enabled
- No `any` types
- Explicit return types on functions
- ESLint + Prettier enforced

### Example

```typescript
// Good
function processRequest(data: ChatRequest): Promise<ChatResponse> {
  // ...
}

// Bad - avoid
function processRequest(data: any) {
  // ...
}
```

### Markdown

- markdownlint enforced
- No trailing spaces
- Single blank line between sections
- Fenced code blocks with language

### YAML

- yamllint enforced
- 2-space indentation
- No trailing spaces

## Testing

### Manual Testing

Test the bridge endpoints directly:

```bash
# Health check
curl http://localhost:3334/health

# Chat endpoint
curl -X POST http://localhost:3334/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello"}'

# Grok endpoint
curl -X POST http://localhost:3334/grok \
  -H "Content-Type: application/json" \
  -d '{"prompt": "What time is it?"}'
```

### Testing in n8n

1. Open n8n at `http://localhost:5678`
2. Create a test workflow with HTTP Request node
3. Point to `http://host.docker.internal:3334/chat`
4. Execute and verify response

## Git Workflow

### Branches

- `main` - Production-ready code
- `feature/*` - New features
- `fix/*` - Bug fixes
- `docs/*` - Documentation updates

### Commit Messages

Follow conventional commits:

```text
feat: add timeout configuration to grok endpoint
fix: handle empty prompt in chat request
docs: update API reference with new parameters
chore: upgrade dependencies
```

### Pre-commit Hooks

Husky runs lint-staged before commits:

- TypeScript files: ESLint + Prettier
- Markdown files: Prettier
- YAML files: yamllint + Prettier
- JSON files: Prettier

## Documentation

### Building Docs Locally

```bash
npm run docs:serve
```

Opens at `http://localhost:8000`.

### Documentation Structure

| File                      | Purpose            |
| ------------------------- | ------------------ |
| `docs/index.md`           | Landing page       |
| `docs/setup.md`           | Installation guide |
| `docs/architecture.md`    | System design      |
| `docs/api-reference.md`   | Endpoint docs      |
| `docs/n8n-integration.md` | Workflow examples  |
| `docs/development.md`     | This guide         |

### Publishing Docs

Docs deploy automatically to GitHub Pages on push to `main`.

## Troubleshooting Development

### Bridge Build Fails

```bash
# Clean and rebuild
cd packages/n8n-nodes-claude
rm -rf dist node_modules
npm ci
npm run build
```

### Lint Errors

```bash
# See specific errors
npm run lint 2>&1 | head -50

# Auto-fix what's possible
npm run lint:fix
```

### Docker Issues

```bash
# Reset containers and volumes
docker compose down -v
docker compose up -d
```

### Port Conflicts

Check what's using the ports:

```bash
lsof -i :3334  # Bridge
lsof -i :5678  # n8n
lsof -i :5432  # PostgreSQL
```

## Release Process

1. Update version in `package.json`
2. Update `CHANGELOG.md`
3. Create PR to `main`
4. After merge, tag the release:

```bash
git tag -a v1.0.0 -m "Release 1.0.0"
git push origin v1.0.0
```

## Resources

- [n8n Documentation](https://docs.n8n.io/)
- [Claude CLI Documentation](https://docs.anthropic.com/en/docs/claude-code)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [ESLint Rules](https://eslint.org/docs/rules/)
