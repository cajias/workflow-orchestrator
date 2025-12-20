# Implementation Plan - Project Scaffolding (TypeScript/Nx)

## Goal

Initialize a robust **Nx Monorepo** for the Workflow Orchestrator, configured with strict linting, Docker-based local
development, and a comprehensive CI pipeline.

## User Review Required

> [!IMPORTANT]
> This plan replaces the previous Python-based approach. We will use `npx create-nx-workspace` to generate the repo.

## Proposed Changes

### 1. Workspace Initialization

- **Command**: `npx create-nx-workspace@latest . --preset=ts --nxCloud=skip`
- **Structure**:

  ```text
  apps/
    orchestrator/       # Node.js app (Temporal Worker)
    e2e/                # Cucumber E2E tests
  libs/
    infra/              # AWS CDK code
    shared/             # Shared types/utils
  tools/                # Custom scripts
  docker-compose.yml    # Local dev environment
  .github/workflows/    # CI pipelines
  ```

### 2. Quality Control (Linting & Formatting)

- **ESLint**: Configure `flat` config with strict rules (Airbnb or similar + TypeScript strict).
- **Prettier**: Standard config.
- **Markdown**: `markdownlint-cli2` for all `.md` files.
- **YAML**: `yaml-lint` for GitHub workflows and docker-compose.
- **Pre-commit**: `husky` + `lint-staged` to enforce these before commit.

### 3. Infrastructure & Local Dev

#### [NEW] [docker-compose.yml](file:///Users/rc/Projects/workspace/workflow-orchestrator/docker-compose.yml)

- **Temporal Server**: `temporalio/auto-setup` (Dev server).
- **Orchestrator**: Builds from `apps/orchestrator`.
- **LocalStack** (Optional): If we need to mock AWS for the infra lib.

### 4. CI/CD

#### [NEW] [.github/workflows/ci.yml](file:///Users/rc/Projects/workspace/workflow-orchestrator/.github/workflows/ci.yml)

- **Lint Job**: Runs `nx run-many -t lint`.
- **Test Job**: Runs `nx run-many -t test`.
- **Build Job**: Runs `nx run-many -t build`.

### 5. Applications

- **Orchestrator**: `nx generate @nx/node:application orchestrator`
- **Infra**: `nx generate @nx/js:library infra`
- **E2E**: `nx generate @nx/node:application e2e` (configured with Cucumber)

## Verification Plan

1. **Scaffold**: Run the Nx generation commands.
2. **Lint Check**: Run `nx lint` and verify it catches issues.
3. **Local Dev**: Run `docker compose up` and verify Temporal and the Worker start.
4. **E2E**: Run `nx e2e e2e` (initially failing or empty, but runnable).
