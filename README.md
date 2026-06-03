<!-- markdownlint-disable MD013 MD033 MD040 MD041 MD049 -->

```
██╗    ██╗ ██████╗ ██████╗ ██╗  ██╗███████╗██╗      ██████╗ ██╗    ██╗
██║    ██║██╔═══██╗██╔══██╗██║ ██╔╝██╔════╝██║     ██╔═══██╗██║    ██║
██║ █╗ ██║██║   ██║██████╔╝█████╔╝ █████╗  ██║     ██║   ██║██║ █╗ ██║
██║███╗██║██║   ██║██╔══██╗██╔═██╗ ██╔══╝  ██║     ██║   ██║██║███╗██║
╚███╔███╔╝╚██████╔╝██║  ██║██║  ██╗██║     ███████╗╚██████╔╝╚███╔███╔╝
 ╚══╝╚══╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝     ╚══════╝ ╚═════╝  ╚══╝╚══╝

 ██████╗ ██████╗  ██████╗██╗  ██╗███████╗███████╗████████╗██████╗  █████╗ ████████╗ ██████╗ ██████╗
██╔═══██╗██╔══██╗██╔════╝██║  ██║██╔════╝██╔════╝╚══██╔══╝██╔══██╗██╔══██╗╚══██╔══╝██╔═══██╗██╔══██╗
██║   ██║██████╔╝██║     ███████║█████╗  ███████╗   ██║   ██████╔╝███████║   ██║   ██║   ██║██████╔╝
██║   ██║██╔══██╗██║     ██╔══██║██╔══╝  ╚════██║   ██║   ██╔══██╗██╔══██║   ██║   ██║   ██║██╔══██╗
╚██████╔╝██║  ██║╚██████╗██║  ██║███████╗███████║   ██║   ██║  ██║██║  ██║   ██║   ╚██████╔╝██║  ██║
 ╚═════╝ ╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝╚══════╝╚══════╝   ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝    ╚═════╝ ╚═╝  ╚═╝
```

<p align="center"><em>Event-driven autonomous workflow platform with agents and MCP tools</em></p>

<p align="center">
  <img src="https://img.shields.io/github/languages/top/cajias/workflow-orchestrator?style=for-the-badge" alt="Language">
  <a href="https://github.com/cajias/workflow-orchestrator/actions"><img src="https://img.shields.io/github/actions/workflow/status/cajias/workflow-orchestrator/ci.yml?style=for-the-badge" alt="Build"></a>
  <a href="https://github.com/cajias/workflow-orchestrator/stargazers"><img src="https://img.shields.io/github/stars/cajias/workflow-orchestrator?style=for-the-badge" alt="Stars"></a>
  <img src="https://img.shields.io/badge/n8n-workflow%20automation-EA4B71?style=for-the-badge" alt="n8n">
</p>

**Drive [Claude](https://claude.com/claude-code) from your [n8n](https://n8n.io) workflows using your existing Pro/Max subscription — no API keys, no per-token billing.** workflow-orchestrator is a lightweight HTTP bridge that wraps the Claude CLI (and a Chrome-driven Grok session) and exposes it to n8n's HTTP Request nodes, so any workflow you build can call an LLM as just another step.

<table>
<tr><td><b>Subscription auth</b></td><td>Uses a <code>CLAUDE_CODE_OAUTH_TOKEN</code> from <code>claude setup-token</code> — runs on your Claude Pro/Max plan instead of metered API billing.</td></tr>
<tr><td><b>HTTP bridge</b></td><td>A small Node/TypeScript server (default port <code>3334</code>) that turns the local Claude CLI into a POST endpoint any HTTP client can hit.</td></tr>
<tr><td><b>n8n-native</b></td><td>Reach the bridge from containerized n8n via <code>http://host.docker.internal:3334</code> using a plain HTTP Request node — no custom community node required.</td></tr>
<tr><td><b>Grok via Chrome</b></td><td>A <code>/grok</code> endpoint drives Grok.com through a Chrome session, with listable sessions for multi-turn flows.</td></tr>
<tr><td><b>Docker Compose stack</b></td><td>One command brings up n8n + PostgreSQL in containers while the bridge runs on the host with access to your CLI and browser.</td></tr>
<tr><td><b>Health-checked</b></td><td>A <code>GET /health</code> endpoint makes the bridge easy to probe from workflows, monitors, or CI.</td></tr>
</table>

## Installation

This is a private monorepo (npm workspaces) intended to be run from source — it is not published to a registry.

```bash
# 1. Clone
git clone https://github.com/cajias/workflow-orchestrator.git
cd workflow-orchestrator

# 2. Install dependencies (root + packages)
npm ci

# 3. Authenticate Claude with your subscription
claude setup-token
cp .env.example .env
# add CLAUDE_CODE_OAUTH_TOKEN=your-token to .env

# 4. Start n8n + PostgreSQL (Docker) and the host bridge
npm run up
```

Then open n8n at `http://localhost:5678` and create your admin account via the first-run setup wizard.

**Requirements:** Node.js >= 18, Docker (for the n8n + PostgreSQL stack), the Claude CLI, and a Claude Pro/Max subscription.

## Usage

The bridge exposes a tiny HTTP API on port `3334`. From a containerized n8n use `http://host.docker.internal:3334`; from the host use `http://localhost:3334`.

| Method | Path             | Purpose                          |
| ------ | ---------------- | -------------------------------- |
| `GET`  | `/health`        | Liveness probe                   |
| `POST` | `/chat`          | Send a prompt to the Claude CLI  |
| `POST` | `/grok`          | Send a prompt to Grok via Chrome |
| `GET`  | `/grok/sessions` | List active Grok sessions        |

Call Claude from an **HTTP Request** node (or any HTTP client):

```bash
curl -X POST http://localhost:3334/chat \
  -H 'Content-Type: application/json' \
  -d '{
    "prompt": "Summarize this support ticket in one sentence.",
    "systemMessage": "You are a concise assistant."
  }'
```

In n8n, point an HTTP Request node at `http://host.docker.internal:3334/chat`, method `POST`, with a JSON body:

```json
{
  "prompt": "Your message",
  "systemMessage": "Optional system prompt"
}
```

## Configuration

Configuration is via environment variables (copy `.env.example` to `.env`):

| Variable                                        | Purpose                                            |
| ----------------------------------------------- | -------------------------------------------------- |
| `CLAUDE_CODE_OAUTH_TOKEN`                       | Subscription OAuth token from `claude setup-token` |
| `N8N_POSTGRES_USER` / `_PASSWORD` / `_DB`       | n8n's PostgreSQL credentials and database name     |
| `N8N_HOST` / `N8N_PROTOCOL` / `N8N_WEBHOOK_URL` | Optional n8n host configuration                    |

The bridge also reads two optional runtime variables: `BRIDGE_PORT` (default `3334`) and `CLAUDE_PATH` (override the path to the Claude CLI binary).

## How it works

n8n runs in Docker and talks over HTTP to a bridge process on the host. The bridge wraps the local Claude CLI (authenticated by your subscription token) and a Chrome-driven Grok session, so workflows can call either model as an ordinary HTTP step.

```mermaid
graph TB
    subgraph Docker
        postgres[(PostgreSQL<br/>:5432)]
        n8n[n8n<br/>:5678]
        n8n --> postgres
    end

    subgraph Host["Host Machine"]
        bridge[Claude Bridge :3334]
        cli[Claude CLI<br/>subscription auth]
        chrome[Chrome<br/>Grok.com]
        bridge -->|POST /chat| cli
        bridge -->|POST /grok| chrome
    end

    n8n -->|HTTP| bridge
```

```text
workflow-orchestrator/
├── packages/n8n-nodes-claude/   # Claude/Grok HTTP bridge
│   ├── src/bridge.ts            # bridge implementation
│   ├── Dockerfile.n8n           # n8n image with bridge tooling
│   └── startup.sh               # container entrypoint
├── docs/                        # setup, architecture, API reference
├── docker-compose.yml           # n8n + PostgreSQL stack
├── start-bridge.sh              # host bridge launcher
└── .env.example                 # configuration template
```

Full docs live in [`docs/`](docs/): [Setup](docs/setup.md), [Architecture](docs/architecture.md), [API Reference](docs/api-reference.md), [n8n Integration](docs/n8n-integration.md), and [Development](docs/development.md).

## Development

The repo uses npm workspaces. Common tasks (all scripts are defined in the root `package.json`):

```bash
npm ci                       # install all workspace dependencies
npm run build --workspaces   # compile the TypeScript bridge
npm run lint                 # eslint + markdownlint + yamllint
npm run format               # prettier --write .
npm run analyze              # knip (dead code) + depcheck + npm audit
npm run docs:serve           # preview the MkDocs site locally
```

CI (`.github/workflows/ci.yml`) runs `npm run lint` followed by a workspace build on every push and pull request to `main` / `develop`. There is no automated test suite yet.

## License

No `LICENSE` file is present in this repository. The root and package `package.json` manifests both declare `"license": "MIT"`, but until a `LICENSE` file is added the licensing terms are not formally established — treat usage accordingly and open an issue if you need clarification.
