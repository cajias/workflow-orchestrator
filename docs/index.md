# Workflow Orchestrator

Welcome to Workflow Orchestrator, an n8n-based workflow automation platform
with integrated Claude CLI support.

## What is Workflow Orchestrator?

Workflow Orchestrator connects n8n's visual workflow automation with Claude AI
using your existing Claude Pro or Max subscription. Instead of paying for API
tokens, you use the same subscription that powers Claude Code.

The system consists of:

- **n8n** - Visual workflow automation platform
- **Claude Bridge** - HTTP server that wraps the Claude CLI
- **PostgreSQL** - Persistent storage for workflows and executions

## Key Features

- **Subscription-based authentication** - No API keys needed
- **Visual workflow builder** - n8n's drag-and-drop interface
- **Grok integration** - Browser automation for Grok.com access
- **Docker-based deployment** - Easy setup with docker-compose

## Getting Started

1. [Setup Guide](setup.md) - Install and configure the system
2. [Architecture](architecture.md) - Understand how components interact
3. [API Reference](api-reference.md) - Bridge endpoint documentation
4. [n8n Integration](n8n-integration.md) - Build workflows with Claude
5. [Development](development.md) - Contribute to the project

## Quick Links

| Resource                                                             | Description               |
| -------------------------------------------------------------------- | ------------------------- |
| [n8n Documentation](https://docs.n8n.io/)                            | Official n8n docs         |
| [Claude CLI](https://docs.anthropic.com/en/docs/claude-code)         | Claude Code documentation |
| [GitHub Repository](https://github.com/cajias/workflow-orchestrator) | Source code               |
