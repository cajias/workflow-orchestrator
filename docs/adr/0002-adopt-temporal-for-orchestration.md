# ADR 0002: Adopt Temporal for Workflow Orchestration

**Status**: Proposed
**Date**: 2025-11-21
**Decision Makers**: Engineering Team
**Related**: [Temporal Architecture Document](../architecture/temporal-orchestration-architecture.md)

## Context

The Workflow Orchestrator platform requires a robust orchestration layer to manage:

1. **Autonomous AI Agents**: Long-running Claude Code/SDK agent executions (minutes to hours)
2. **Human-in-the-Loop**: Approval gates for code changes before application
3. **Multi-Agent Coordination**: Multiple agents working on dependent tasks
4. **Durability**: Cannot lose progress when processes crash or servers restart
5. **State Management**: Complex state across multi-step workflows
6. **Event-Driven Triggers**: React to GitHub webhooks and task management events
7. **Observability**: Complete audit trail of agent actions and decisions

### Current State

- Platform is in design phase
- No existing orchestration layer
- Need to choose between building custom solution vs adopting existing platform

### Alternatives Considered

1. **Temporal.io** (Recommended)
2. **LangGraph** (Agent-specific framework)
3. **Dagster** (Data pipeline orchestrator)
4. **Apache Airflow** (Workflow scheduler)
5. **Custom Solution** (Build our own)

## Decision

**Adopt Temporal.io** as the orchestration layer for the Workflow Orchestrator platform.

### Specific Choices

- **Platform**: Temporal.io
- **Language**: Python (for workflows and activities)
- **Deployment**: Start with Temporal dev server → Temporal Cloud for production
- **SDK Version**: Temporal Python SDK v1.5.0+
- **Integration**: Event-driven via GitHub webhooks

## Rationale

### Why Temporal?

| Requirement          | Temporal Solution                       | Alternative Solutions                               |
| -------------------- | --------------------------------------- | --------------------------------------------------- |
| **Durability**       | Event sourcing with automatic replay    | Manual checkpointing (custom), limited (LangGraph)  |
| **Human-in-Loop**    | Native signals/queries with timeouts    | Polling/webhooks (custom), basic (others)           |
| **Long-Running**     | Workflows can run indefinitely          | Limited to batch windows (Airflow), manual (custom) |
| **State Management** | Automatic persistence in workflow state | Manual database + locking (custom)                  |
| **Multi-Agent**      | Child workflows + signals               | Limited (LangGraph), separate jobs (Dagster)        |
| **Observability**    | Complete event history + Web UI         | Custom logging (all alternatives)                   |
| **Retry Logic**      | Declarative retry policies              | Manual retry loops (custom)                         |
| **Production-Ready** | Used by OpenAI, Snap, Netflix           | Not designed for this use case                      |

### State-of-the-Art Validation

Recent developments (2024-2025) validate this choice:

1. **OpenAI Agents SDK Integration** (Sept 2025)
   - OpenAI added native Temporal support for agent durability
   - OpenAI uses Temporal internally for async workflows
   - Public preview demonstrates production viability

2. **Pydantic AI + Temporal**
   - Type-safe agent framework with native Temporal support
   - Works with Claude (Anthropic), GPT-4, other LLMs

3. **MCP (Model Context Protocol) Integration**
   - Durable execution for MCP tools
   - Long-running interactive tools with state

4. **Production Examples**
   - Ambient trading agents (3 coordinated agents)
   - Multi-agent research systems
   - Agentic AI platforms

### Language Choice: Python

**Why Python over TypeScript or Go?**

✅ **Best LLM Ecosystem**: Native SDKs for Anthropic, OpenAI, LangChain
✅ **Code Analysis Tools**: Rich AST libraries, static analysis
✅ **Team Familiarity**: Most AI developers know Python
✅ **Development Speed**: Fastest prototyping
✅ **Pydantic**: Type-safe data validation
✅ **Async/Await**: Clean concurrent code

Alternatives:

- **TypeScript**: Good alternative if team is JS-heavy (similar SDK quality)
- **Go**: Use only if performance is critical bottleneck (better for high-throughput infrastructure)

### Deployment Strategy

**Phase 1 (Development)**:

- Temporal dev server (`temporal server start-dev`)
- Single worker process
- Local testing

**Phase 2 (Staging)**:

- Docker Compose with PostgreSQL
- Multi-worker deployment
- Full integration testing

**Phase 3 (Production)**:

- **Option A**: Temporal Cloud (recommended for MVP)
  - Managed service, zero infrastructure
  - Cost: ~$200-500/month at low volume
  - 99.99% SLA
  - Fastest time-to-value

- **Option B**: Self-hosted on Kubernetes
  - Full control
  - Cost: Infrastructure + DevOps time
  - Requires Temporal cluster management
  - Consider after product-market fit

## Consequences

### Positive

✅ **Never Lose Work**: Durable execution means crashes don't lose agent progress
✅ **Clean Code**: Eliminate manual state management, retry logic, polling
✅ **Production-Ready**: Battle-tested platform used at scale
✅ **Developer Experience**: Good docs, active community, clean SDK
✅ **Observability**: Complete audit trail built-in
✅ **Scalability**: Proven to handle billions of workflows
✅ **Time-to-Market**: Focus on business logic, not infrastructure

### Negative

⚠️ **Infrastructure Dependency**: Requires running Temporal server

- _Mitigation_: Temporal Cloud eliminates this for production

⚠️ **Learning Curve**: Team must learn Temporal concepts (workflows, activities, signals)

- _Mitigation_: Excellent documentation, clear mental model, 1-week spike to validate

⚠️ **Latency Overhead**: Adds ~10-100ms vs plain code

- _Acceptable_: Our workflows run for minutes/hours, not milliseconds

⚠️ **Cost**: Temporal Cloud or self-hosting infrastructure

- _Justification_: Eliminates development time for durable execution, state management

⚠️ **Vendor Lock-in**: Migrating away from Temporal would be significant work

- _Mitigation_: Open-source core, can self-host, widespread adoption reduces risk

### Trade-offs Accepted

1. **Complexity for Reliability**: Accept infrastructure complexity to gain durability
2. **Latency for Durability**: Accept minor latency to never lose work
3. **Learning Investment**: Team invests time learning Temporal for long-term productivity

## Implementation Plan

### Phase 1: Spike (1 week)

- Set up local Temporal dev server
- Implement minimal workflow (task execution + approval)
- Test with mock GitHub webhook
- **Go/No-Go Decision**: Based on team comfort and technical validation

### Phase 2: MVP (3-4 weeks)

- Implement full task execution workflow
- GitHub webhook integration
- Human approval UI
- MCP tool discovery
- Deploy to staging

### Phase 3: Production (2 weeks)

- Temporal Cloud setup
- Production deployment
- Monitoring and alerting
- Documentation

### Phase 4: Scale (ongoing)

- Multi-agent coordination
- Resource optimization
- Advanced features

## Metrics for Success

**Technical Metrics**:

- Zero lost workflows due to crashes (durability)
- <5% workflow execution failures (reliability)
- <1min time-to-recovery on failures (resilience)
- > 95% test coverage for workflows and activities

**Business Metrics**:

- Developer productivity (time spent on orchestration code)
- Time-to-market for new agent capabilities
- Operational overhead (DevOps time on orchestration)

## Alternatives Rejected

### 1. LangGraph

**Why Considered**: Agent-specific framework, good for LLM workflows
**Why Rejected**:

- Limited durability (no automatic state recovery)
- Basic human-in-the-loop support
- Less mature for production
- Smaller community and adoption

**Use Case**: Better for research/experimentation, not production orchestration

### 2. Dagster

**Why Considered**: Data pipeline orchestrator, good observability
**Why Rejected**:

- Designed for batch data pipelines, not interactive agents
- Limited human-in-the-loop support
- Overkill for our use case

**Use Case**: Better for data engineering teams, not AI agent orchestration

### 3. Apache Airflow

**Why Considered**: Widely adopted, mature
**Why Rejected**:

- Batch-oriented (DAG runs on schedule, not event-driven)
- Poor support for long-running interactive tasks
- Complex setup and configuration
- Not designed for agent orchestration

**Use Case**: Better for scheduled ETL jobs, not autonomous agents

### 4. Custom Solution

**Why Considered**: Full control, no external dependencies
**Why Rejected**:

- Would take months to build equivalent durability and state management
- Ongoing maintenance burden
- Unlikely to match Temporal's reliability
- Team time better spent on product features

**Use Case**: Only if Temporal fundamentally doesn't meet requirements (not the case)

## Validation

This decision will be validated during the 1-week spike (Phase 1) by:

1. ✅ Successfully implementing task execution workflow
2. ✅ Demonstrating human approval with signals
3. ✅ Testing crash recovery (kill worker mid-workflow)
4. ✅ Measuring developer experience and learning curve
5. ✅ Confirming integration with Claude API and MCP tools

**Go Criteria**:

- Team comfortable with Temporal concepts
- End-to-end workflow execution successful
- Crash recovery works as expected
- No major technical blockers discovered

**No-Go Criteria**:

- Significant technical limitations discovered
- Learning curve too steep for team
- Performance issues in development
- Alternative solution becomes clearly superior

## References

- [Temporal Orchestration Architecture](../architecture/temporal-orchestration-architecture.md)
- [Temporal AI Solutions](https://temporal.io/solutions/ai)
- [OpenAI Agents SDK Integration](https://temporal.io/blog/announcing-openai-agents-sdk-integration)
- [Durable AI Agents with Pydantic](https://temporal.io/blog/build-durable-ai-agents-pydantic-ai-and-temporal)
- [Durable MCP](https://temporal.io/blog/durable-mcp-how-to-give-agentic-systems-superpowers)
- [Temporal Research Document](../temporal-ai-orchestration-research.md)

## Revision History

| Date       | Version | Changes          | Author           |
| ---------- | ------- | ---------------- | ---------------- |
| 2025-11-21 | 1.0     | Initial proposal | AI Research Team |

---

**Next Steps**:

1. Team review and discussion
2. Schedule 1-week technical spike
3. Go/No-Go decision after spike
4. Update ADR status to "Accepted" or "Rejected" based on spike results
