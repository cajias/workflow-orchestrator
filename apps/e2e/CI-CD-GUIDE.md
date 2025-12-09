# CI/CD Integration Guide for E2E Tests

**Last Updated:** December 7, 2025
**Status:** Production Ready

---

## Overview

This guide shows how to integrate the Workflow Orchestrator E2E test suite into GitHub Actions CI/CD pipelines. The test infrastructure is fully automated and requires no manual intervention.

**Key Features:**

- Automated Docker Compose lifecycle management
- Health checks ensure services are ready before tests run
- Screenshot capture on test failures
- HTML test reports as artifacts
- Two test modes: Full E2E (Docker) and UI-only (dev server)

---

## Quick Start

### Minimal GitHub Actions Workflow

```yaml
# .github/workflows/e2e-tests.yml
name: E2E Tests

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 15

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build applications
        run: npx nx run-many -t build --exclude=e2e

      - name: Run E2E tests
        run: npx nx e2e e2e

      - name: Upload test artifacts
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: e2e-test-results
          path: |
            apps/e2e/reports/
            apps/e2e/screenshots/
          retention-days: 7
```

---

## Prerequisites

### Required Services

The GitHub Actions runner must have:

1. **Docker** - Pre-installed on GitHub-hosted runners
2. **Docker Compose** - Pre-installed on GitHub-hosted runners
3. **Node.js 20+** - Configured via `actions/setup-node`

### Environment Variables

No secrets required for basic E2E tests. Optional variables:

```yaml
env:
  # Optional: Enable debug logging
  LOG_LEVEL: debug

  # Optional: For agent runtime tests (Phase 3+)
  CLAUDE_CODE_OAUTH_TOKEN: ${{ secrets.CLAUDE_CODE_TOKEN }}
```

---

## Pre-Build Steps

### Why Pre-Build is Required

The E2E tests run against Docker containers that serve pre-built applications. Building inside Docker is slow, so we build on the host first and copy artifacts into containers.

### Build Command

```bash
npx nx run-many -t build --exclude=e2e
```

**What this builds:**

- `apps/web` - React frontend (Next.js)
- `apps/api` - NestJS backend
- `apps/agent-runtime` - Agent execution service
- `libs/*` - Shared libraries

**Build artifacts:**

- `dist/apps/web/` - Static frontend files
- `dist/apps/api/` - Compiled backend
- `dist/apps/agent-runtime/` - Compiled agent runtime

### Build Caching (Optional)

Speed up CI by caching Nx build cache:

```yaml
- name: Setup Nx cache
  uses: actions/cache@v4
  with:
    path: |
      .nx/cache
      node_modules/.cache
    key: ${{ runner.os }}-nx-${{ hashFiles('**/package-lock.json') }}
    restore-keys: |
      ${{ runner.os }}-nx-
```

---

## Test Execution

### Full E2E Tests (Recommended for CI)

```yaml
- name: Run E2E tests
  run: npx nx e2e e2e
  timeout-minutes: 10
```

**What happens:**

1. `BeforeAll` hook starts Docker Compose (all 6 services)
2. Health checks wait for services to be ready (<10s for critical services)
3. Cucumber runs all test scenarios (12 Phase 2 scenarios)
4. `AfterAll` hook stops Docker Compose
5. Exit code 0 if all tests pass, non-zero if failures

**Duration:** 3-5 minutes
**Services started:** web, api, agent-runtime, temporal, postgres, zigflow

---

### UI-Only Tests (Faster for UI Changes)

For PRs that only change frontend code:

```yaml
- name: Start dev server in background
  run: |
    cd apps/web
    npm run dev &
    echo $! > /tmp/dev-server.pid
    sleep 10  # Wait for dev server to start

- name: Run UI tests
  run: UI_TEST=true npx nx e2e:ui e2e
  timeout-minutes: 3

- name: Stop dev server
  if: always()
  run: kill $(cat /tmp/dev-server.pid)
```

**Duration:** ~30 seconds
**Services started:** None (dev server only)

---

## Docker Configuration

### Test-Specific Configuration

The E2E tests use `docker-compose.test.yml` overlay for test-specific settings:

```yaml
# docker-compose.test.yml
services:
  api:
    volumes:
      # Mount Docker socket for MCP server access
      - /var/run/docker.sock:/var/run/docker.sock:ro
    environment:
      - NODE_ENV=test
      - LOG_LEVEL=debug

  agent-runtime:
    environment:
      - AGENT_TYPE=mock # Use mock agent for deterministic tests
      - LOG_LEVEL=debug

  web:
    environment:
      - NODE_ENV=test
```

### Docker Compose Command

The test infrastructure automatically runs:

```bash
docker compose -f docker-compose.yml -f docker-compose.test.yml up -d
```

This merges base configuration with test overrides.

---

## Health Checks

### Service Health Check Details

The test infrastructure waits for services to be healthy before running tests:

| Service         | Health Check URL               | Timeout | Expected Time    |
| --------------- | ------------------------------ | ------- | ---------------- |
| Web Frontend    | <http://localhost:3000>        | 120s    | <10s             |
| API Server      | <http://localhost:3002/health> | 120s    | <10s             |
| Agent Runtime   | <http://localhost:3001/health> | 120s    | <10s             |
| Temporal Web UI | <http://localhost:8233>        | 180s    | >120s (optional) |

### Health Check Implementation

```typescript
// apps/e2e/support/docker-hooks.ts
await Promise.all([
  waitForHealth('http://localhost:3000'),
  waitForHealth('http://localhost:3002/health'),
  waitForHealth('http://localhost:3001/health'),
]);
```

**Smart Polling:**

- Checks every 2 seconds
- Returns immediately when service is healthy
- Throws error if timeout exceeded

---

## Artifact Collection

### Test Reports

The test suite generates comprehensive artifacts for debugging:

```yaml
- name: Upload test artifacts
  if: failure() # Only upload on failure
  uses: actions/upload-artifact@v4
  with:
    name: e2e-test-results-${{ github.run_number }}
    path: |
      apps/e2e/reports/cucumber-report.html
      apps/e2e/reports/screenshots/
    retention-days: 7
```

**Artifacts generated:**

- `cucumber-report.html` - Interactive HTML test report
- `screenshots/*.png` - Failure screenshots with step context
- Console logs (in GitHub Actions output)

### Always Upload (Optional)

To collect artifacts even on success:

```yaml
- name: Upload test artifacts
  if: always() # Upload on success AND failure
  uses: actions/upload-artifact@v4
  with:
    name: e2e-test-results-${{ github.run_number }}
    path: apps/e2e/reports/
    retention-days: 7
```

---

## Advanced Configurations

### Matrix Testing (Multiple Node Versions)

```yaml
jobs:
  e2e:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [18, 20, 22]

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
      - run: npm ci
      - run: npx nx run-many -t build --exclude=e2e
      - run: npx nx e2e e2e
```

---

### Parallel Test Execution

Split tests by feature for faster execution:

```yaml
jobs:
  e2e:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        feature:
          - workflow-editor-phase2
          - mcp-tree-view
          - task-execution

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npx nx run-many -t build --exclude=e2e

      - name: Run specific feature tests
        run: |
          cd apps/e2e
          npx cucumber-js features/${{ matrix.feature }}.feature
```

---

### Docker Layer Caching

Speed up Docker Compose startup with layer caching:

```yaml
- name: Set up Docker Buildx
  uses: docker/setup-buildx-action@v3

- name: Cache Docker layers
  uses: actions/cache@v4
  with:
    path: /tmp/.buildx-cache
    key: ${{ runner.os }}-buildx-${{ github.sha }}
    restore-keys: |
      ${{ runner.os }}-buildx-

- name: Build and cache Docker images
  run: |
    docker compose -f docker-compose.yml -f docker-compose.test.yml build \
      --cache-from type=local,src=/tmp/.buildx-cache \
      --cache-to type=local,dest=/tmp/.buildx-cache-new

- name: Move cache
  run: |
    rm -rf /tmp/.buildx-cache
    mv /tmp/.buildx-cache-new /tmp/.buildx-cache
```

---

### Scheduled E2E Tests

Run comprehensive E2E tests on a schedule:

```yaml
name: Nightly E2E Tests

on:
  schedule:
    - cron: '0 2 * * *' # 2 AM UTC daily
  workflow_dispatch: # Allow manual trigger

jobs:
  e2e-full:
    runs-on: ubuntu-latest
    timeout-minutes: 30

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'

      - run: npm ci
      - run: npx nx run-many -t build --exclude=e2e
      - run: npx nx e2e e2e

      # Always upload artifacts for scheduled runs
      - name: Upload results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: nightly-e2e-${{ github.run_number }}
          path: apps/e2e/reports/
          retention-days: 30
```

---

## MCP Server Configuration

### Docker Socket Mount

The test environment requires Docker socket access for MCP integration:

```yaml
# docker-compose.test.yml
services:
  api:
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
```

This allows the API container to query MCP servers via Docker Desktop.

### MCP Tools Available

With Docker socket mounted, tests have access to:

- **GitHub MCP Server** - 30+ tools for repository operations
- **Notion MCP Server** - 20+ tools for database/page operations
- **Playwright MCP Server** - 30+ tools for browser automation

Total: **87 MCP tools** available in E2E tests

### Verification Script

Verify MCP configuration before tests:

```bash
cd apps/e2e
./verify-mcp-config.sh
```

This script checks:

- Docker socket is accessible
- MCP servers are listed
- Tools can be queried

---

## Troubleshooting

### Test Failures in CI

**Symptom:** Tests pass locally but fail in CI

**Common Causes:**

1. **Build artifacts missing**
   - Fix: Ensure `npx nx run-many -t build` runs before tests

2. **Docker services not healthy**
   - Fix: Check GitHub Actions logs for health check failures
   - Increase timeouts if services are slow to start

3. **Port conflicts**
   - Fix: GitHub runners are clean, but check for conflicting services

4. **Timing issues**
   - Fix: Add waits in tests, don't rely on hard-coded delays

---

### Docker Startup Failures

**Symptom:** `Docker is not running` or services don't start

**Solutions:**

```yaml
# Verify Docker is available
- name: Verify Docker
  run: |
    docker --version
    docker compose version
    docker ps

# Check Docker daemon
- name: Start Docker daemon
  if: runner.os == 'Linux'
  run: |
    sudo systemctl start docker
    sudo systemctl status docker
```

---

### Slow Test Execution

**Problem:** Tests take >10 minutes

**Optimizations:**

1. **Cache dependencies:**

   ```yaml
   - uses: actions/setup-node@v4
     with:
       node-version: '20'
       cache: 'npm'
   ```

2. **Cache Nx builds:**

   ```yaml
   - uses: actions/cache@v4
     with:
       path: .nx/cache
       key: nx-${{ hashFiles('**/package-lock.json') }}
   ```

3. **Parallelize builds:**

   ```yaml
   - run: npx nx run-many -t build --parallel=3
   ```

4. **Use UI-only tests for non-backend changes:**

   ```yaml
   - if: contains(github.event.head_commit.modified, 'apps/web/')
     run: UI_TEST=true npx nx e2e:ui e2e
   ```

---

### Artifact Upload Failures

**Problem:** Artifacts don't upload or are too large

**Solutions:**

```yaml
# Compress before upload
- name: Compress artifacts
  if: failure()
  run: |
    cd apps/e2e/reports
    tar -czf ../e2e-reports.tar.gz .

- name: Upload compressed artifacts
  if: failure()
  uses: actions/upload-artifact@v4
  with:
    name: e2e-reports
    path: apps/e2e/e2e-reports.tar.gz
    retention-days: 7
```

---

## Best Practices

### 1. Run E2E Tests on Every PR

```yaml
on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main]
```

### 2. Use Branch Protection Rules

Require E2E tests to pass before merging:

GitHub Settings -> Branches -> Branch protection rules:

- Require status checks to pass: `e2e`
- Require branches to be up to date

### 3. Set Appropriate Timeouts

```yaml
jobs:
  e2e:
    timeout-minutes: 15 # Job timeout

    steps:
      - name: Run tests
        run: npx nx e2e e2e
        timeout-minutes: 10 # Step timeout
```

### 4. Fail Fast on Critical Tests

```yaml
strategy:
  fail-fast: true # Stop all jobs if one fails
  matrix:
    feature: [critical, extended]
```

### 5. Separate Critical and Extended Tests

```yaml
jobs:
  e2e-critical:
    # Run on every commit
    runs-on: ubuntu-latest
    steps:
      - run: npx cucumber-js --tags "@smoke"

  e2e-full:
    # Run only on main branch
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - run: npx nx e2e e2e
```

---

## Complete Example Workflow

### Production-Ready GitHub Actions Configuration

```yaml
# .github/workflows/e2e-tests.yml
name: E2E Tests

on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main]
  workflow_dispatch: # Allow manual trigger

jobs:
  e2e:
    name: E2E Tests (Docker)
    runs-on: ubuntu-latest
    timeout-minutes: 15

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Setup Nx cache
        uses: actions/cache@v4
        with:
          path: .nx/cache
          key: ${{ runner.os }}-nx-${{ hashFiles('**/package-lock.json') }}
          restore-keys: |
            ${{ runner.os }}-nx-

      - name: Install dependencies
        run: npm ci

      - name: Verify Docker
        run: |
          docker --version
          docker compose version

      - name: Build applications
        run: npx nx run-many -t build --exclude=e2e --parallel=3

      - name: Run E2E tests
        run: npx nx e2e e2e
        timeout-minutes: 10

      - name: Upload test reports
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: e2e-reports-${{ github.run_number }}
          path: |
            apps/e2e/reports/cucumber-report.html
            apps/e2e/reports/screenshots/
          retention-days: 7

      - name: Upload Docker logs
        if: failure()
        run: |
          mkdir -p apps/e2e/reports/docker-logs
          docker compose logs > apps/e2e/reports/docker-logs/all.log
          docker compose logs web > apps/e2e/reports/docker-logs/web.log
          docker compose logs api > apps/e2e/reports/docker-logs/api.log
          docker compose logs agent-runtime > apps/e2e/reports/docker-logs/agent-runtime.log

      - name: Upload all artifacts
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: e2e-full-debug-${{ github.run_number }}
          path: apps/e2e/reports/
          retention-days: 7

  e2e-ui:
    name: E2E Tests (UI-only)
    runs-on: ubuntu-latest
    timeout-minutes: 5
    if: contains(github.event.head_commit.modified, 'apps/web/')

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - run: npm ci
      - run: npx nx build web

      - name: Start dev server
        run: |
          cd apps/web
          npm run dev &
          echo $! > /tmp/dev-server.pid
          sleep 10

      - name: Run UI tests
        run: UI_TEST=true npx nx e2e:ui e2e

      - name: Stop dev server
        if: always()
        run: kill $(cat /tmp/dev-server.pid) || true

      - name: Upload artifacts
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: e2e-ui-reports-${{ github.run_number }}
          path: apps/e2e/reports/
          retention-days: 7
```

---

## Next Steps

After integrating E2E tests into CI/CD:

1. **Monitor test execution times** - Optimize if >10 minutes
2. **Review test reports regularly** - Identify flaky tests
3. **Expand test coverage** - Add more scenarios as features are added
4. **Set up notifications** - Slack/email alerts for test failures
5. **Document common failures** - Add to troubleshooting section

---

## Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Cucumber Documentation](https://cucumber.io/docs/cucumber/)
- [Playwright Documentation](https://playwright.dev/)
- Project E2E README: `apps/e2e/README.md`
- Test Results: `apps/e2e/PHASE2-E2E-TEST-RESULTS.md`

---

_Guide created: December 7, 2025_
_Infrastructure status: Production ready_
_Ready for CI/CD integration_
