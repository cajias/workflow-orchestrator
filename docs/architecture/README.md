# Architecture Documentation

This directory contains comprehensive architecture research and specifications for the Workflow Orchestrator platform.

## Documents Overview

### Executive Level

📄 **[Executive Summary](../EXECUTIVE_SUMMARY.md)** (5-10 min read)

- TL;DR recommendation: Adopt Temporal
- Key benefits and trade-offs
- Cost analysis and timeline
- Risk assessment

**Start here** if you need to understand the recommendation quickly.

---

### Technical Specification

📐 **[Temporal Orchestration Architecture](./temporal-orchestration-architecture.md)** (30-60 min read)

- Complete architectural specification
- State-of-the-art review (2024-2025 developments)
- Detailed workflow patterns with code examples
- Integration patterns for GitHub, Claude, and MCP
- Scalability and production deployment strategies
- 6-week implementation roadmap

**Read this** for complete technical understanding and implementation details.

---

### Research Deep-Dive

🔬 **[Temporal AI Orchestration Research](../temporal-ai-orchestration-research.md)** (90+ min read)

- Comprehensive research on Temporal for AI agents
- Fundamental concepts (durability, state management, signals/queries)
- Current state of the art (OpenAI integration, Pydantic AI, MCP)
- 5 workflow patterns with full implementations
- Minimal architecture with working code examples
- Production deployment patterns and best practices
- 30+ resource links and references

**Read this** for deep technical validation and learning Temporal concepts.

---

## Architecture Decision Records

### ADR 0002: Adopt Temporal for Orchestration

📋 **[Full ADR](../adr/0002-adopt-temporal-for-orchestration.md)**

**Status**: Proposed (pending 1-week spike validation)

**Decision**: Adopt Temporal.io as the orchestration layer using Python SDK

**Key Rationale**:

- ✅ Production-proven for AI agents (OpenAI, Anthropic ecosystem)
- ✅ Native human-in-the-loop support (signals/queries)
- ✅ Durable execution (never lose agent progress)
- ✅ Complete observability (built-in audit trail)
- ✅ Faster time-to-market than custom solution

**Alternatives Considered**:

- LangGraph (rejected: limited production durability)
- Dagster (rejected: designed for data pipelines, not agents)
- Airflow (rejected: batch-oriented, not interactive)
- Custom solution (rejected: 6+ months development time)

---

## Getting Started

### For Decision Makers

1. Read [Executive Summary](../EXECUTIVE_SUMMARY.md) (5 min)
2. Review [ADR 0002](../adr/0002-adopt-temporal-for-orchestration.md) (10 min)
3. Discuss with team
4. Approve 1-week technical spike

### For Developers

1. Read [Quick Start Guide](../QUICKSTART.md) (10 min)
2. Skim [Temporal Architecture](./temporal-orchestration-architecture.md) (focus on workflow patterns)
3. Try local setup (30 min)
4. Review [Research Document](../temporal-ai-orchestration-research.md) for deep understanding

### For Architects

1. Read [Temporal Architecture](./temporal-orchestration-architecture.md) (full document)
2. Review [Research Document](../temporal-ai-orchestration-research.md) (especially sections 2-3)
3. Evaluate against project requirements
4. Prepare questions for spike validation

---

## Implementation Path

### Phase 0: Validation (Current)

- ✅ Research complete
- ✅ Architecture documented
- ✅ ADR written
- ⏳ Team review
- ⏳ 1-week technical spike

### Phase 1: MVP (Weeks 1-4)

- Local development setup
- Basic workflow implementation
- GitHub webhook integration
- Human approval flow
- MCP tool integration

### Phase 2: Production (Weeks 5-6)

- Temporal Cloud deployment
- Monitoring and alerting
- Production testing
- Documentation

### Phase 3: Scale (Ongoing)

- Multi-agent coordination
- Advanced features
- Performance optimization

---

## Key Deliverables

This research produced:

1. ✅ **Comprehensive State-of-the-Art Review**
   - 2024-2025 developments in AI agent orchestration
   - OpenAI Agents SDK integration analysis
   - Pydantic AI and MCP integration patterns

2. ✅ **Complete Architecture Specification**
   - Three-layer architecture mapped to Temporal
   - Workflow patterns with production-ready code
   - Integration patterns for GitHub, Claude, MCP
   - Scalability and deployment strategies

3. ✅ **Implementation Roadmap**
   - 6-week path to production
   - Phase-by-phase deliverables
   - Clear success metrics

4. ✅ **Working Code Examples**
   - Minimal workflow (~300 lines)
   - Activity patterns for LLM calls, GitHub, MCP
   - Human-in-the-loop approval flow
   - Docker Compose for local development

5. ✅ **Decision Documentation**
   - Architecture Decision Record (ADR)
   - Executive summary
   - Risk assessment
   - Cost analysis

---

## Architecture Diagrams

### High-Level Architecture

```text
┌─────────────────────────────────────────────────────────────┐
│                  TASK MANAGEMENT LAYER                       │
│  (GitHub Issues, Task Metadata, Dependencies)                │
└────────────────────────┬────────────────────────────────────┘
                         │ Events (Webhooks)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│               RUNTIME/AGENT LAYER (Temporal)                 │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         Temporal Workflow Orchestration                 │ │
│  │  • Task Execution Workflows                             │ │
│  │  • Multi-Agent Coordination                             │ │
│  │  • Human-in-the-Loop Signals                            │ │
│  │  • State Management & Durability                        │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         Temporal Activity Workers                       │ │
│  │  • Claude Agent Execution                               │ │
│  │  • GitHub API Integration                               │ │
│  │  • MCP Tool Discovery                                   │ │
│  └────────────────────────────────────────────────────────┘ │
└────────────────────────┬────────────────────────────────────┘
                         │ Tool Calls
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    MCP TOOLS LAYER                           │
│  (File Ops, Git Ops, Code Analysis, External APIs)          │
└─────────────────────────────────────────────────────────────┘
```

### Workflow Execution Flow

```text
GitHub Event → Temporal Workflow → Agent Activities → MCP Tools
      │              │                    │                │
      │              │                    │                │
  Issue Created   Orchestrate          Execute         Use Tools
  with "agent"    Multi-Step         Claude Agent     (Git, Files,
     Label         Process             with Tools       APIs, etc.)
      │              │                    │                │
      │              ▼                    ▼                │
      │         Wait for               Propose            │
      │         Human Approval         Changes            │
      │              │                    │                │
      │              ▼                    │                │
      │         User Approves             │                │
      │              │                    │                │
      │              ▼                    ▼                ▼
      └────────  Apply Changes ───────────────────────────┘
                     │
                     ▼
              Update GitHub Issue
```

---

## Questions & Next Steps

### Common Questions

**Q: Is this overkill?**
A: No. Your requirements (durability, human-in-loop, multi-agent) are exactly what Temporal solves.
Simpler solutions would require rebuilding these capabilities.

**Q: What if the spike fails?**
A: We pivot to alternatives. But confidence is high given OpenAI's adoption for agents.

**Q: Can we start minimal?**
A: Yes! Dev server on laptop → Temporal Cloud for MVP → self-host later if needed.

**Q: How long to productive?**
A: Most teams productive within days. The spike validates this for your team.

### Next Steps

1. **Team Review** (This week)
   - Review executive summary
   - Discuss concerns and questions
   - Approve technical spike

2. **Technical Spike** (1 week)
   - Implement minimal workflow
   - Test crash recovery
   - Validate developer experience
   - Go/No-Go decision

3. **Implementation** (If approved)
   - Execute 6-week roadmap
   - Deploy to production
   - Iterate and improve

---

## Contributors

**Research Team**: AI Research & Architecture
**Date**: November 21, 2025
**Status**: Ready for Review

## Feedback

Questions or feedback on this architecture? Open an issue or reach out to the team.
