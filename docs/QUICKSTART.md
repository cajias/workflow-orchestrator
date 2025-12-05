# Workflow Orchestrator - Quick Start Guide

Get your first autonomous agent workflow running in **30 minutes**.

## Prerequisites

- Python 3.9+
- Docker (optional, for full stack)
- GitHub account (for webhook testing)
- Claude Pro or Max subscription (for OAuth authentication)

## Installation

### 1. Install Temporal Dev Server

**macOS (Homebrew)**:

```bash
brew install temporal
```

**Other platforms**:

```bash
# Download from https://docs.temporal.io/cli
curl -sSf https://temporal.download/cli.sh | sh
```

### 2. Clone and Setup Project

```bash
cd workflow-orchestrator
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -e ".[dev]"
```

### 3. Authenticate with Claude

Claude Code uses OAuth authentication with your Claude Pro/Max subscription (no API key needed):

```bash
# Login to Claude (opens browser for OAuth)
claude login

# Verify authentication
claude --version
```

Your credentials are stored in `~/.claude/` and refresh automatically.

### 4. Configure Environment

```bash
cp .env.example .env
# Edit .env with your GitHub token:
# - GITHUB_TOKEN=ghp_...
```

> **Note**: No `ANTHROPIC_API_KEY` needed. Claude Code uses your subscription via OAuth.
> See [ADR-0004](./adr/0004-claude-code-authentication.md) for details.

## Running Locally

### Terminal 1: Start Temporal Server

```bash
temporal server start-dev
```

Visit <http://localhost:8080> for the Temporal Web UI.

### Terminal 2: Start Worker

```bash
python worker.py
```

You should see:

```text
Worker started. Listening for workflows...
Task queue: coding-agent-queue
```

### Terminal 3: Start API Server

```bash
uvicorn src.api.webhooks:app --reload --port 8000
```

## Test Your First Workflow

### Option 1: Direct API Call

```bash
curl -X POST http://localhost:8000/start-task \
  -H "Content-Type: application/json" \
  -d '{
    "task_id": "test-task-1",
    "task_spec": {
      "description": "Add type hints to all functions in utils.py",
      "domain": "coding"
    }
  }'
```

Response:

```json
{
  "workflow_id": "task-test-task-1",
  "status": "started"
}
```

### Option 2: GitHub Webhook (via ngrok)

**1. Install ngrok**:

```bash
brew install ngrok  # macOS
# or download from https://ngrok.com
```

**2. Expose local server**:

```bash
ngrok http 8000
```

Copy the forwarding URL (e.g., `https://abc123.ngrok.io`)

**3. Configure GitHub Webhook**:

- Go to your repo → Settings → Webhooks → Add webhook
- Payload URL: `https://abc123.ngrok.io/webhooks/github`
- Content type: `application/json`
- Events: Select "Issues"
- Save

**4. Test**:

- Create an issue in your repo
- Add label "agent-task"
- Check Temporal UI (<http://localhost:8080>) for workflow execution

## Monitor Workflow Execution

### Temporal Web UI

1. Open <http://localhost:8080>
2. Click "Workflows"
3. Find your workflow (search by `task-test-task-1`)
4. View execution history, event timeline, and current state

### Query Workflow Status

```bash
curl http://localhost:8000/status/task-test-task-1
```

Response:

```json
{
  "workflow_id": "task-test-task-1",
  "status": {
    "agent_status": "executing_agent",
    "proposed_changes_count": 0,
    "awaiting_approval": false
  },
  "proposed_changes": []
}
```

## Approve Changes

When agent proposes changes, you'll see `"awaiting_approval": true` in status.

**Approve**:

```bash
curl -X POST http://localhost:8000/approve \
  -H "Content-Type: application/json" \
  -d '{
    "workflow_id": "task-test-task-1",
    "decision": true,
    "reason": "Changes look good!"
  }'
```

**Reject**:

```bash
curl -X POST http://localhost:8000/approve \
  -H "Content-Type: application/json" \
  -d '{
    "workflow_id": "task-test-task-1",
    "decision": false,
    "reason": "Needs more tests"
  }'
```

## Get Final Result

```bash
curl http://localhost:8000/result/task-test-task-1
```

## Troubleshooting

### Worker not picking up tasks

- Check task queue name matches in worker and workflow starter
- Verify Temporal server is running (<http://localhost:8080>)
- Check worker logs for errors

### Authentication errors

- Run `claude login` to re-authenticate
- Verify credentials exist: `ls ~/.claude/`
- Check Claude subscription is active (Pro or Max required)
- For Docker: ensure `~/.claude` is mounted into container

### Workflow timeout

- Check activity timeout settings
- Verify network connectivity for LLM API calls
- Look for errors in Temporal Web UI workflow history

## Next Steps

1. **Customize Agent**: Edit `src/activities/agent.py` to change agent behavior
2. **Add Tools**: Implement MCP tool discovery in `src/mcp/registry.py`
3. **Multi-Task**: Test project orchestration with multiple dependent tasks
4. **Production**: Follow deployment guide in `docs/architecture/`

## Project Structure

```text
workflow-orchestrator/
├── worker.py                    # Temporal worker entry point
├── src/
│   ├── workflows/
│   │   └── task_execution.py   # Main task workflow
│   ├── activities/
│   │   ├── agent.py            # Claude agent execution
│   │   ├── github.py           # GitHub API integration
│   │   └── mcp_tools.py        # MCP tool discovery
│   ├── api/
│   │   └── webhooks.py         # GitHub webhook handler
│   └── mcp/
│       └── registry.py         # MCP tool registry
├── tests/
│   ├── test_workflows.py       # Workflow tests
│   └── test_activities.py      # Activity tests
└── docs/
    ├── QUICKSTART.md           # This file
    └── architecture/           # Architecture docs
```

## Useful Commands

```bash
# List all workflows
temporal workflow list

# Describe specific workflow
temporal workflow describe --workflow-id task-test-task-1

# Show workflow execution
temporal workflow show --workflow-id task-test-task-1

# Cancel workflow
temporal workflow cancel --workflow-id task-test-task-1

# Query workflow
temporal workflow query --workflow-id task-test-task-1 --type get_status
```

## Resources

- **Architecture Guide**: `docs/architecture/temporal-orchestration-architecture.md`
- **Temporal Docs**: <https://docs.temporal.io/>
- **Temporal Python SDK**: <https://docs.temporal.io/develop/python>
- **Claude API Docs**: <https://docs.anthropic.com/>

## Getting Help

- **Temporal Discord**: <https://temporal.io/slack>
- **Project Issues**: Create an issue in this repo
- **Temporal Community**: <https://community.temporal.io>
