# Temporal.io for AI Agent Orchestration: Comprehensive Research Analysis

**Date:** November 21, 2025
**Purpose:** Evaluate Temporal.io for orchestrating AI coding agents with human-in-the-loop approval patterns

---

## Executive Summary

Temporal.io has emerged as a leading platform for orchestrating AI agents, particularly for long-running, stateful
workflows requiring durability and human interaction. Recent developments (2024-2025) include:

- **OpenAI Agents SDK Integration** (Public Preview): Native durable execution for OpenAI agents
- **Pydantic AI Support**: Type-safe agent framework with native Temporal support
- **MCP (Model Context Protocol) Integration**: Durable execution for MCP tools
- **Production Adoption**: Used by OpenAI internally for asynchronous workflows and image generation

**Key Finding:** Temporal is exceptionally well-suited for coding agent orchestration due to its durable execution
model, built-in state management, and robust human-in-the-loop patterns.

---

## 1. Temporal Fundamentals for AI Orchestration

### 1.1 Core Architecture Components

```text
┌─────────────────────────────────────────────────────────┐
│                    Temporal Service                      │
│  (Brain: tracks workflows, activities, tasks)           │
└─────────────────────┬───────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
   ┌────▼────┐   ┌───▼────┐   ┌───▼────┐
   │ Worker  │   │ Worker │   │ Worker │
   │ Pool 1  │   │ Pool 2 │   │ Pool N │
   └────┬────┘   └───┬────┘   └───┬────┘
        │            │            │
   Activities   Activities   Activities
   (LLM calls)  (Tools)     (External APIs)
```

**Four Essential Components:**

1. **Temporal Service**: Central orchestrator tracking all workflows and activities
2. **Workers**: Compute nodes executing workflow and activity code
3. **Data Store**: Persistent storage (PostgreSQL/MySQL/Cassandra) for workflow state
4. **Clients**: SDKs and Web UI for workflow interaction

### 1.2 Durable Execution Model

**Key Principle:** "Workflows can run—and keep running—for years, even if the underlying infrastructure fails."

**How it Works:**

- Every operation (LLM call, tool execution, external API request) is recorded as an Event
- Events form an Event History that acts as an immutable audit trail
- On failure/crash, Temporal automatically replays the Event History to restore exact state
- Workflows resume from the point of failure without re-executing completed steps

**Critical for AI Agents:**

```python
@workflow.defn
class CodingAgentWorkflow:
    @workflow.run
    async def run(self, task: str) -> str:
        # LLM decides on approach
        plan = await workflow.execute_activity(
            call_llm,
            args=["create plan", task],
            start_to_close_timeout=timedelta(minutes=5),
            retry_policy=RetryPolicy(maximum_attempts=3)
        )

        # If crash happens here, workflow resumes with saved 'plan'

        # Execute code changes
        result = await workflow.execute_activity(
            apply_code_changes,
            args=[plan],
            start_to_close_timeout=timedelta(minutes=10)
        )

        return result
```

### 1.3 State Management

**Automatic State Persistence:**

- Workflows hold state over extended periods (hours, days, months, years)
- No manual checkpointing required
- State survives process crashes, network failures, server restarts

**For Multi-Turn Conversations:**

```python
@workflow.defn
class ConversationalAgent:
    def __init__(self):
        self.conversation_history = []
        self.current_goal = None
        self.tool_results = []

    @workflow.run
    async def run(self):
        while True:
            # State persists across all iterations
            user_input = await workflow.wait_condition(
                lambda: self.has_new_input
            )
            # Process and maintain history...
```

### 1.4 Event Handling: Signals, Queries, and Updates

**Three Message-Passing Mechanisms:**

| Mechanism   | Purpose                        | Use Case                             | Execution               |
| ----------- | ------------------------------ | ------------------------------------ | ----------------------- |
| **Signals** | Write operations, asynchronous | Send user approval, inject inputs    | Non-blocking            |
| **Queries** | Read operations                | Check agent status, retrieve history | Synchronous, read-only  |
| **Updates** | Validated write operations     | Update configuration with validation | Synchronous, can reject |

#### Example: Human-in-the-Loop Pattern

```python
@workflow.defn
class ApprovalWorkflow:
    def __init__(self):
        self.approved = False
        self.approval_received = False

    @workflow.signal
    async def approve(self, decision: bool):
        """Signal: Async write operation"""
        self.approved = decision
        self.approval_received = True

    @workflow.query
    def get_status(self) -> dict:
        """Query: Read current state"""
        return {
            "approved": self.approved,
            "waiting": not self.approval_received
        }

    @workflow.run
    async def run(self, action: str):
        # Execute action
        result = await workflow.execute_activity(
            dangerous_operation,
            args=[action]
        )

        # Wait for human approval (up to 5 days)
        await workflow.wait_condition(
            lambda: self.approval_received,
            timeout=timedelta(days=5)
        )

        if self.approved:
            await workflow.execute_activity(commit_changes)
        else:
            await workflow.execute_activity(rollback_changes)
```

### 1.5 Failure Handling, Retries, and Timeouts

**Activity Retry Policies:**

```python
# Declarative retry configuration
retry_policy = RetryPolicy(
    initial_interval=timedelta(seconds=1),
    maximum_interval=timedelta(minutes=1),
    maximum_attempts=5,
    backoff_coefficient=2.0,
    non_retryable_error_types=["ValueError"]
)

await workflow.execute_activity(
    call_llm_api,
    retry_policy=retry_policy,
    start_to_close_timeout=timedelta(minutes=5)
)
```

**Compensation Patterns (Saga Pattern):**

```python
@workflow.defn
class SagaWorkflow:
    @workflow.run
    async def run(self):
        try:
            # Step 1: Clone repository
            clone_result = await workflow.execute_activity(clone_repo)

            # Step 2: Make changes
            changes = await workflow.execute_activity(modify_code)

            # Step 3: Run tests
            test_result = await workflow.execute_activity(run_tests)

            if not test_result.passed:
                raise Exception("Tests failed")

        except Exception as e:
            # Backward Recovery: Undo previous steps
            await workflow.execute_activity(cleanup_repo)
            await workflow.execute_activity(notify_failure, args=[str(e)])
            raise
```

**Timeout Strategies for AI Agents:**

- **LLM calls**: 30s - 5 minutes (depending on model complexity)
- **Code execution**: 5-30 minutes (compilation, testing)
- **Human approval**: Hours to days
- **Overall workflow**: Unbounded (can run indefinitely)

---

## 2. Current State of the Art

### 2.1 Temporal + OpenAI Integration

**Announced:** September 2025 (Public Preview)

**Key Features:**

- Native integration with OpenAI Agents SDK
- Every agent invocation wrapped in a Temporal Activity
- Automatic retry on LLM failures
- Durable conversation state

**Architecture:**

```python
from temporalio.contrib.openai_agents import OpenAIAgentsPlugin, activity_as_tool
from agents import Agent, Runner

# Configure client with plugin
client = await Client.connect(
    "localhost:7233",
    plugins=[
        OpenAIAgentsPlugin(
            model_params=ModelActivityParameters(
                start_to_close_timeout=timedelta(seconds=30)
            )
        )
    ]
)

@workflow.defn
class OpenAIAgentWorkflow:
    @workflow.run
    async def run(self, prompt: str) -> str:
        agent = Agent(
            name="Coding Assistant",
            instructions="Help with code modifications and testing.",
            tools=[
                activity_as_tool(
                    read_file,
                    start_to_close_timeout=timedelta(seconds=10)
                ),
                activity_as_tool(
                    write_file,
                    start_to_close_timeout=timedelta(seconds=10)
                )
            ]
        )
        result = await Runner.run(agent, prompt)
        return result.final_output
```

### 2.2 Temporal + Anthropic Claude Patterns

**Integration via Pydantic AI:**

- Pydantic AI provides native Temporal support
- Supports Claude (Anthropic), GPT-4 (OpenAI), and other LLMs via LiteLLM
- Type-safe agent definitions

**Example from Production Systems:**

```python
from pydantic_ai import Agent
from temporalio import workflow, activity

@activity.defn
async def call_claude(prompt: str, context: dict) -> str:
    agent = Agent(
        'anthropic:claude-sonnet-4-5',
        system_prompt="You are a coding assistant."
    )
    result = await agent.run(prompt, message_history=context.get('history'))
    return result.data

@workflow.defn
class ClaudeWorkflow:
    @workflow.run
    async def run(self, task: str):
        # Durable execution with Claude
        response = await workflow.execute_activity(
            call_claude,
            args=[task, self.get_context()],
            retry_policy=RetryPolicy(maximum_attempts=3)
        )
        return response
```

### 2.3 Real-World Production Examples

#### Example 1: OpenAI Internal Use

- Uses Temporal for asynchronous workflows and operations
- Image generation at scale feature powered by Temporal
- Handles multi-step workflows reliably even when individual steps crash

#### Example 2: Ambient Trading Agents

**Architecture:** Three coordinated agents for automated trading

```text
┌─────────────────────────────────────────────────────┐
│              Broker Agent (User Interface)          │
│  - Receives user intents                            │
│  - Routes feedback to execution/judge agents        │
└─────────────────┬───────────────────────────────────┘
                  │
        ┌─────────┼─────────┐
        │                   │
┌───────▼────────┐  ┌──────▼────────┐
│ Execution Agent│  │  Judge Agent  │
│ - Trading logic│  │ - Performance │
│ - Order exec   │  │ - Strategy    │
└────────────────┘  └───────────────┘
```

**Key Patterns Used:**

- Temporal Schedules (proactive execution every 25 seconds)
- Signals for inter-agent communication
- Long-running workflows as "agent actors"
- Real-time feedback routing

#### Example 3: Multi-Agent Research System (Anthropic)

- Anthropic's engineering blog describes multi-agent research systems
- The `mcp-agent` framework implements Anthropic's "Building Effective Agents" patterns
- Temporal provides pause/resume/recovery for sophisticated workflows

### 2.4 Durable Execution Patterns for LLM Interactions

#### Pattern 1: Retry with Exponential Backoff

```python
# LLM calls can fail due to rate limits, timeouts, etc.
@activity.defn
async def call_llm_with_retry(prompt: str) -> str:
    # Temporal handles retries automatically based on policy
    # No need to implement retry logic in the activity
    return await llm_client.complete(prompt)

# Usage in workflow
result = await workflow.execute_activity(
    call_llm_with_retry,
    args=[prompt],
    retry_policy=RetryPolicy(
        initial_interval=timedelta(seconds=1),
        maximum_interval=timedelta(seconds=30),
        maximum_attempts=5,
        backoff_coefficient=2.0
    )
)
```

#### Pattern 2: LLM Response Validation and Self-Healing

```python
@activity.defn
async def call_llm_validated(prompt: str, schema: dict) -> dict:
    response = await llm_client.complete(prompt)
    try:
        validated = validate_against_schema(response, schema)
        return validated
    except ValidationError:
        # Temporal will retry until LLM provides valid response
        raise ApplicationError("Invalid LLM response format", non_retryable=False)

# Workflow automatically retries until LLM succeeds
validated_response = await workflow.execute_activity(
    call_llm_validated,
    args=[prompt, expected_schema],
    retry_policy=RetryPolicy(maximum_attempts=10)
)
```

#### Pattern 3: Conversation History Management

```python
@workflow.defn
class ConversationWorkflow:
    def __init__(self):
        self.messages = []
        self.compacted = False

    @workflow.run
    async def run(self):
        while True:
            # Check if history too large
            if len(self.messages) > 50 and not self.compacted:
                # Compact history using LLM summarization
                summary = await workflow.execute_activity(
                    compact_conversation_history,
                    args=[self.messages]
                )
                self.messages = [summary] + self.messages[-10:]
                self.compacted = True

            # Continue conversation...
```

#### Pattern 4: Parallel Tool Execution

```python
@workflow.defn
class ParallelToolWorkflow:
    @workflow.run
    async def run(self, tools_to_execute: list):
        # Execute multiple tools in parallel
        results = await asyncio.gather(*[
            workflow.execute_activity(
                execute_tool,
                args=[tool],
                start_to_close_timeout=timedelta(minutes=5)
            )
            for tool in tools_to_execute
        ])

        # Aggregate results
        return self.synthesize_results(results)
```

---

## 3. Architecture Patterns for AI Agent Orchestration

### 3.1 Workflow Patterns

#### Pattern A: Single-Agent Sequential Workflow

**Use Case:** Simple task execution with linear steps

```python
@workflow.defn
class SequentialAgentWorkflow:
    @workflow.run
    async def run(self, task: str) -> str:
        # Step 1: Understand task
        understanding = await workflow.execute_activity(
            analyze_task,
            args=[task],
            start_to_close_timeout=timedelta(minutes=2)
        )

        # Step 2: Create plan
        plan = await workflow.execute_activity(
            create_execution_plan,
            args=[understanding],
            start_to_close_timeout=timedelta(minutes=3)
        )

        # Step 3: Execute plan
        result = await workflow.execute_activity(
            execute_plan,
            args=[plan],
            start_to_close_timeout=timedelta(minutes=30)
        )

        # Step 4: Verify results
        verification = await workflow.execute_activity(
            verify_execution,
            args=[result],
            start_to_close_timeout=timedelta(minutes=5)
        )

        return verification
```

#### Pattern B: Multi-Agent Parallel Workflow

**Use Case:** Multiple specialized agents working independently

```python
@workflow.defn
class ParallelAgentWorkflow:
    @workflow.run
    async def run(self, task: str):
        # Execute multiple agents in parallel
        results = await asyncio.gather(
            # Agent 1: Code analysis
            workflow.execute_child_workflow(
                CodeAnalysisAgent,
                args=[task],
                id=f"code-analysis-{workflow.info().workflow_id}"
            ),
            # Agent 2: Test generation
            workflow.execute_child_workflow(
                TestGenerationAgent,
                args=[task],
                id=f"test-gen-{workflow.info().workflow_id}"
            ),
            # Agent 3: Documentation
            workflow.execute_child_workflow(
                DocumentationAgent,
                args=[task],
                id=f"docs-{workflow.info().workflow_id}"
            )
        )

        # Synthesize results
        return self.combine_results(results)
```

#### Pattern C: Dynamic Agent Workflow

**Use Case:** Agent decides which tools to use at runtime

```python
@workflow.defn
class DynamicAgentWorkflow:
    @workflow.run
    async def run(self, goal: str):
        while not self.goal_achieved:
            # Agent decides next action
            next_action = await workflow.execute_activity(
                agent_decide_action,
                args=[goal, self.get_context()],
                start_to_close_timeout=timedelta(minutes=2)
            )

            # Dynamically execute chosen tool
            tool_result = await workflow.execute_activity(
                execute_dynamic_tool,
                args=[next_action.tool_name, next_action.parameters],
                start_to_close_timeout=timedelta(minutes=10)
            )

            # Update context
            self.context.append(tool_result)

            # Check if goal achieved
            self.goal_achieved = await workflow.execute_activity(
                check_goal_completion,
                args=[goal, self.context]
            )

        return self.context
```

#### Pattern D: Human-in-the-Loop Workflow

**Use Case:** Critical operations requiring human approval

```python
@workflow.defn
class HumanApprovalWorkflow:
    def __init__(self):
        self.approval_received = False
        self.approved = False
        self.pending_action = None

    @workflow.signal
    async def approve(self, decision: bool):
        self.approved = decision
        self.approval_received = True

    @workflow.query
    def get_pending_action(self) -> dict:
        return {
            "action": self.pending_action,
            "status": "pending" if not self.approval_received else "decided"
        }

    @workflow.run
    async def run(self, task: str):
        # Agent proposes action
        proposed_action = await workflow.execute_activity(
            agent_propose_action,
            args=[task],
            start_to_close_timeout=timedelta(minutes=5)
        )

        self.pending_action = proposed_action

        # Send notification to human
        await workflow.execute_activity(
            notify_human_approval_needed,
            args=[proposed_action],
            start_to_close_timeout=timedelta(seconds=30)
        )

        # Wait for approval (max 24 hours)
        await workflow.wait_condition(
            lambda: self.approval_received,
            timeout=timedelta(hours=24)
        )

        if not self.approval_received:
            raise ApplicationError("Approval timeout")

        if self.approved:
            # Execute approved action
            result = await workflow.execute_activity(
                execute_approved_action,
                args=[proposed_action],
                start_to_close_timeout=timedelta(minutes=30)
            )
            return result
        else:
            return {"status": "rejected", "action": proposed_action}
```

### 3.2 Signal/Query Patterns for Human Interaction

#### Pattern 1: Approval Gate

```python
@workflow.defn
class ApprovalGateWorkflow:
    def __init__(self):
        self.approval_queue = []
        self.approvals = {}

    @workflow.signal
    async def submit_approval(self, approval_id: str, decision: bool):
        self.approvals[approval_id] = decision

    @workflow.query
    def list_pending_approvals(self) -> list:
        return [aid for aid in self.approval_queue if aid not in self.approvals]

    async def request_approval(self, action: dict) -> bool:
        approval_id = str(uuid.uuid4())
        self.approval_queue.append(approval_id)

        await workflow.execute_activity(
            send_approval_request,
            args=[approval_id, action]
        )

        await workflow.wait_condition(
            lambda: approval_id in self.approvals,
            timeout=timedelta(hours=48)
        )

        return self.approvals.get(approval_id, False)
```

#### Pattern 2: Interactive Feedback Loop

```python
@workflow.defn
class InteractiveFeedbackWorkflow:
    def __init__(self):
        self.feedback_queue = []
        self.latest_output = None

    @workflow.signal
    async def provide_feedback(self, feedback: str):
        self.feedback_queue.append(feedback)

    @workflow.query
    def get_latest_output(self) -> dict:
        return self.latest_output

    @workflow.run
    async def run(self, task: str):
        iterations = 0
        while iterations < 5:
            # Generate output
            output = await workflow.execute_activity(
                agent_generate_output,
                args=[task, self.feedback_queue]
            )

            self.latest_output = output

            # Notify user
            await workflow.execute_activity(
                notify_user_for_feedback,
                args=[output]
            )

            # Wait for feedback (30 minutes)
            await workflow.wait_condition(
                lambda: len(self.feedback_queue) > iterations,
                timeout=timedelta(minutes=30)
            )

            if len(self.feedback_queue) <= iterations:
                # No feedback, assume approved
                break

            iterations += 1

        return self.latest_output
```

#### Pattern 3: Progress Monitoring

```python
@workflow.defn
class MonitorableWorkflow:
    def __init__(self):
        self.progress = {
            "current_step": 0,
            "total_steps": 0,
            "step_details": [],
            "started_at": None,
            "estimated_completion": None
        }

    @workflow.query
    def get_progress(self) -> dict:
        return self.progress

    @workflow.signal
    async def pause(self):
        self.paused = True

    @workflow.signal
    async def resume(self):
        self.paused = False

    async def execute_step(self, step: dict):
        self.progress["current_step"] += 1
        self.progress["step_details"].append({
            "name": step["name"],
            "started_at": workflow.now()
        })

        # Execute actual step
        result = await workflow.execute_activity(
            execute_agent_step,
            args=[step]
        )

        # Update completion estimate
        elapsed = workflow.now() - self.progress["started_at"]
        per_step_time = elapsed / self.progress["current_step"]
        remaining_steps = self.progress["total_steps"] - self.progress["current_step"]
        self.progress["estimated_completion"] = (
            workflow.now() + (per_step_time * remaining_steps)
        )

        return result
```

### 3.3 State Management for Agent Sessions

#### Pattern 1: Session State Workflow

```python
@dataclass
class AgentSession:
    session_id: str
    user_id: str
    conversation_history: list
    current_goal: str
    tool_results: dict
    metadata: dict

@workflow.defn
class AgentSessionWorkflow:
    def __init__(self):
        self.session = None
        self.active = True

    @workflow.run
    async def run(self, session_id: str, user_id: str):
        self.session = AgentSession(
            session_id=session_id,
            user_id=user_id,
            conversation_history=[],
            current_goal=None,
            tool_results={},
            metadata={"created_at": workflow.now()}
        )

        # Session runs indefinitely until explicitly ended
        await workflow.wait_condition(lambda: not self.active)

        return self.session

    @workflow.signal
    async def add_message(self, message: dict):
        self.session.conversation_history.append(message)

    @workflow.signal
    async def set_goal(self, goal: str):
        self.session.current_goal = goal

    @workflow.signal
    async def end_session(self):
        self.active = False

    @workflow.query
    def get_session_state(self) -> AgentSession:
        return self.session
```

#### Pattern 2: Context Window Management

```python
@workflow.defn
class ContextManagedWorkflow:
    def __init__(self):
        self.full_history = []
        self.working_context = []
        self.context_limit = 50  # messages

    async def add_to_context(self, item: dict):
        self.full_history.append(item)
        self.working_context.append(item)

        # Check if context needs compaction
        if len(self.working_context) > self.context_limit:
            # Summarize older messages
            summary = await workflow.execute_activity(
                summarize_context,
                args=[self.working_context[:-10]],
                start_to_close_timeout=timedelta(minutes=2)
            )

            # Keep summary + recent 10 messages
            self.working_context = [summary] + self.working_context[-10:]

    @workflow.query
    def get_full_history(self) -> list:
        return self.full_history

    @workflow.query
    def get_working_context(self) -> list:
        return self.working_context
```

### 3.4 Error Handling and Compensation

#### Pattern 1: Saga Pattern for Multi-Step Operations

```python
@workflow.defn
class SagaAgentWorkflow:
    def __init__(self):
        self.completed_steps = []

    @workflow.run
    async def run(self, task: str):
        try:
            # Step 1: Clone repo
            clone_result = await workflow.execute_activity(
                clone_repository,
                args=[task.repo_url],
                start_to_close_timeout=timedelta(minutes=5)
            )
            self.completed_steps.append(("clone", clone_result))

            # Step 2: Analyze code
            analysis = await workflow.execute_activity(
                analyze_codebase,
                args=[clone_result.path],
                start_to_close_timeout=timedelta(minutes=10)
            )
            self.completed_steps.append(("analyze", analysis))

            # Step 3: Make changes
            changes = await workflow.execute_activity(
                apply_code_changes,
                args=[clone_result.path, task.changes],
                start_to_close_timeout=timedelta(minutes=15)
            )
            self.completed_steps.append(("changes", changes))

            # Step 4: Run tests
            test_result = await workflow.execute_activity(
                run_test_suite,
                args=[clone_result.path],
                start_to_close_timeout=timedelta(minutes=30)
            )

            if not test_result.passed:
                raise ApplicationError("Tests failed", non_retryable=True)

            # Step 5: Commit and push
            commit_result = await workflow.execute_activity(
                commit_and_push,
                args=[clone_result.path, "Applied changes"],
                start_to_close_timeout=timedelta(minutes=5)
            )

            return commit_result

        except Exception as e:
            # Compensate: Undo all completed steps
            await self.compensate()
            raise

    async def compensate(self):
        """Roll back completed steps in reverse order"""
        for step_name, step_result in reversed(self.completed_steps):
            try:
                if step_name == "clone":
                    await workflow.execute_activity(
                        cleanup_repository,
                        args=[step_result.path]
                    )
                elif step_name == "changes":
                    await workflow.execute_activity(
                        revert_changes,
                        args=[step_result.path]
                    )
                # Add other compensation logic
            except Exception as comp_error:
                workflow.logger.error(
                    f"Compensation failed for {step_name}: {comp_error}"
                )
```

#### Pattern 2: Circuit Breaker for External Services

```python
@activity.defn
async def call_external_service_with_circuit_breaker(
    service: str,
    params: dict
) -> dict:
    """Activity with circuit breaker pattern"""

    # Get circuit breaker state from shared storage
    circuit_state = await get_circuit_state(service)

    if circuit_state.is_open():
        raise ApplicationError(
            f"Circuit breaker open for {service}",
            non_retryable=True
        )

    try:
        result = await external_service_call(service, params)
        await circuit_state.record_success()
        return result
    except Exception as e:
        await circuit_state.record_failure()
        raise
```

### 3.5 Activity Patterns for External AI Services

#### Pattern 1: LLM Activity with Rate Limit Handling

```python
@activity.defn
async def call_llm_with_rate_limit(
    prompt: str,
    model: str = "gpt-4",
    max_tokens: int = 1000
) -> str:
    """
    Activity for calling LLM with automatic rate limit handling.
    Temporal will retry automatically on rate limit errors.
    """
    try:
        response = await openai_client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=max_tokens
        )
        return response.choices[0].message.content
    except RateLimitError as e:
        # Raise as retryable error
        activity.heartbeat(f"Rate limited, will retry: {e}")
        raise ApplicationError("Rate limited", non_retryable=False)
    except APIError as e:
        # Raise as retryable error
        raise ApplicationError(f"API error: {e}", non_retryable=False)
```

#### Pattern 2: Streaming LLM Response

```python
@activity.defn
async def call_llm_streaming(
    prompt: str,
    callback_url: str
) -> str:
    """
    Stream LLM response and send chunks to callback URL.
    Uses heartbeating to keep activity alive during streaming.
    """
    full_response = []

    stream = await openai_client.chat.completions.create(
        model="gpt-4",
        messages=[{"role": "user", "content": prompt}],
        stream=True
    )

    async for chunk in stream:
        if chunk.choices[0].delta.content:
            content = chunk.choices[0].delta.content
            full_response.append(content)

            # Send to callback and heartbeat
            await send_to_callback(callback_url, {"chunk": content})
            activity.heartbeat(f"Streamed {len(full_response)} chunks")

    return "".join(full_response)
```

#### Pattern 3: Tool Execution Activity

```python
@activity.defn
async def execute_tool(
    tool_name: str,
    parameters: dict,
    execution_context: dict
) -> dict:
    """
    Dynamic tool execution activity.
    Loads tool from registry and executes with parameters.
    """
    # Get tool from registry
    tool = TOOL_REGISTRY.get(tool_name)
    if not tool:
        raise ApplicationError(f"Tool not found: {tool_name}", non_retryable=True)

    # Validate parameters
    try:
        validated_params = tool.validate_parameters(parameters)
    except ValidationError as e:
        raise ApplicationError(f"Invalid parameters: {e}", non_retryable=True)

    # Execute tool with timeout
    try:
        result = await asyncio.wait_for(
            tool.execute(validated_params, execution_context),
            timeout=tool.timeout_seconds
        )
        return {
            "tool": tool_name,
            "result": result,
            "status": "success"
        }
    except asyncio.TimeoutError:
        raise ApplicationError(f"Tool execution timeout: {tool_name}", non_retryable=False)
    except Exception as e:
        raise ApplicationError(f"Tool execution failed: {e}", non_retryable=False)
```

#### Pattern 4: Embedding Generation Activity

```python
@activity.defn
async def generate_embeddings(
    texts: list[str],
    model: str = "text-embedding-ada-002"
) -> list[list[float]]:
    """
    Generate embeddings for text chunks.
    Batches requests to optimize API usage.
    """
    embeddings = []
    batch_size = 100

    for i in range(0, len(texts), batch_size):
        batch = texts[i:i + batch_size]

        response = await openai_client.embeddings.create(
            model=model,
            input=batch
        )

        batch_embeddings = [item.embedding for item in response.data]
        embeddings.extend(batch_embeddings)

        # Heartbeat to show progress
        activity.heartbeat(f"Processed {i + len(batch)}/{len(texts)} texts")

    return embeddings
```

---

## 4. Minimal Architecture Design for Coding Agents

### 4.1 Simplest Temporal Setup

**Components:**

```text
┌─────────────────────────────────────────────────────┐
│            Temporal Development Server               │
│  (temporal server start-dev)                         │
│  - Embedded server (SQLite)                          │
│  - Web UI on :8080                                   │
│  - gRPC on :7233                                     │
└─────────────────────────────────────────────────────┘
                         │
                         │
┌────────────────────────▼────────────────────────────┐
│                   Worker Process                     │
│  - Executes workflows and activities                │
│  - Single process for development                   │
│  - Can handle multiple concurrent workflows         │
└─────────────────────────────────────────────────────┘
                         │
                         │
┌────────────────────────▼────────────────────────────┐
│                  Client Application                  │
│  - FastAPI/Flask web server                         │
│  - Starts workflows                                 │
│  - Sends signals for human interaction              │
│  - Queries workflow state                           │
└─────────────────────────────────────────────────────┘
```

### 4.2 Minimal File Structure

```text
coding-agent/
├── .env
├── pyproject.toml
├── src/
│   ├── __init__.py
│   ├── workflows/
│   │   ├── __init__.py
│   │   └── coding_agent.py
│   ├── activities/
│   │   ├── __init__.py
│   │   ├── llm.py
│   │   ├── file_operations.py
│   │   └── git_operations.py
│   ├── tools/
│   │   ├── __init__.py
│   │   └── registry.py
│   └── api/
│       ├── __init__.py
│       └── main.py
├── worker.py
└── tests/
    ├── test_workflows.py
    └── test_activities.py
```

### 4.3 Minimal Implementation

**File: `pyproject.toml`**

```toml
[project]
name = "coding-agent"
version = "0.1.0"
requires-python = ">=3.9"
dependencies = [
    "temporalio>=1.5.0",
    "fastapi>=0.109.0",
    "uvicorn>=0.27.0",
    "openai>=1.0.0",
    "pydantic>=2.0.0",
    "python-dotenv>=1.0.0"
]

[project.optional-dependencies]
dev = [
    "pytest>=7.4.0",
    "pytest-asyncio>=0.21.0",
    "pytest-temporal>=1.0.0"
]
```

**File: `.env`**

```bash
# LLM Configuration
LLM_API_KEY=your-openai-api-key
LLM_MODEL=gpt-4

# Temporal Configuration
TEMPORAL_ADDRESS=localhost:7233
TEMPORAL_NAMESPACE=default
TEMPORAL_TASK_QUEUE=coding-agent-queue
```

**File: `src/activities/llm.py`**

```python
from temporalio import activity
from openai import AsyncOpenAI
import os

client = AsyncOpenAI(api_key=os.getenv("LLM_API_KEY"))

@activity.defn
async def call_llm(prompt: str, system_prompt: str = None) -> str:
    """Call LLM with prompt."""
    messages = []
    if system_prompt:
        messages.append({"role": "system", "content": system_prompt})
    messages.append({"role": "user", "content": prompt})

    response = await client.chat.completions.create(
        model=os.getenv("LLM_MODEL", "gpt-4"),
        messages=messages,
        max_tokens=2000
    )

    return response.choices[0].message.content

@activity.defn
async def analyze_code(file_path: str, instruction: str) -> dict:
    """Analyze code file based on instruction."""
    with open(file_path, 'r') as f:
        code = f.read()

    prompt = f"""Analyze this code file and {instruction}:

File: {file_path}

{code}

Provide your analysis in JSON format with keys: analysis, suggestions, changes_needed.
"""

    response = await call_llm(prompt)
    import json
    return json.loads(response)
```

**File: `src/activities/file_operations.py`**

```python
from temporalio import activity
import os
from pathlib import Path

@activity.defn
async def read_file(file_path: str) -> str:
    """Read file contents."""
    with open(file_path, 'r') as f:
        return f.read()

@activity.defn
async def write_file(file_path: str, content: str) -> dict:
    """Write content to file."""
    Path(file_path).parent.mkdir(parents=True, exist_ok=True)
    with open(file_path, 'w') as f:
        f.write(content)
    return {"file_path": file_path, "size": len(content)}

@activity.defn
async def list_files(directory: str, pattern: str = "*.py") -> list:
    """List files in directory matching pattern."""
    from glob import glob
    return glob(f"{directory}/**/{pattern}", recursive=True)
```

**File: `src/workflows/coding_agent.py`**

```python
from temporalio import workflow
from datetime import timedelta
import asyncio

with workflow.unsafe.imports_passed_through():
    from ..activities.llm import call_llm, analyze_code
    from ..activities.file_operations import read_file, write_file, list_files

@workflow.defn
class CodingAgentWorkflow:
    def __init__(self):
        self.approval_received = False
        self.approved = False
        self.proposed_changes = []

    @workflow.signal
    async def approve_changes(self, decision: bool):
        """Signal to approve or reject proposed changes."""
        self.approved = decision
        self.approval_received = True

    @workflow.query
    def get_proposed_changes(self) -> list:
        """Query to get proposed changes."""
        return self.proposed_changes

    @workflow.query
    def get_status(self) -> dict:
        """Query to get current workflow status."""
        return {
            "approval_received": self.approval_received,
            "approved": self.approved,
            "changes_count": len(self.proposed_changes)
        }

    @workflow.run
    async def run(self, task: str, repo_path: str) -> dict:
        """
        Main workflow: analyze code, propose changes, wait for approval, apply changes.
        """
        # Step 1: List Python files in repository
        files = await workflow.execute_activity(
            list_files,
            args=[repo_path, "*.py"],
            start_to_close_timeout=timedelta(seconds=30)
        )

        # Step 2: Analyze relevant files
        analyses = []
        for file_path in files[:5]:  # Limit to first 5 files
            analysis = await workflow.execute_activity(
                analyze_code,
                args=[file_path, task],
                start_to_close_timeout=timedelta(minutes=3)
            )
            analyses.append({"file": file_path, "analysis": analysis})

        # Step 3: Generate proposed changes
        proposed_changes_prompt = f"""
Task: {task}

Analyses: {analyses}

Generate specific code changes needed. Return JSON array with:
[{{"file": "path", "original": "code", "modified": "code", "explanation": "why"}}]
"""

        changes_response = await workflow.execute_activity(
            call_llm,
            args=[proposed_changes_prompt],
            start_to_close_timeout=timedelta(minutes=5),
            retry_policy=workflow.RetryPolicy(maximum_attempts=3)
        )

        import json
        self.proposed_changes = json.loads(changes_response)

        # Step 4: Wait for human approval (timeout: 24 hours)
        await workflow.wait_condition(
            lambda: self.approval_received,
            timeout=timedelta(hours=24)
        )

        if not self.approval_received:
            return {
                "status": "timeout",
                "message": "No approval received within 24 hours"
            }

        if not self.approved:
            return {
                "status": "rejected",
                "proposed_changes": self.proposed_changes
            }

        # Step 5: Apply approved changes
        applied_changes = []
        for change in self.proposed_changes:
            result = await workflow.execute_activity(
                write_file,
                args=[change["file"], change["modified"]],
                start_to_close_timeout=timedelta(seconds=30)
            )
            applied_changes.append(result)

        return {
            "status": "completed",
            "applied_changes": applied_changes,
            "files_modified": len(applied_changes)
        }
```

**File: `worker.py`**

```python
import asyncio
from temporalio.client import Client
from temporalio.worker import Worker
from dotenv import load_dotenv
import os

from src.workflows.coding_agent import CodingAgentWorkflow
from src.activities.llm import call_llm, analyze_code
from src.activities.file_operations import read_file, write_file, list_files

async def main():
    load_dotenv()

    # Connect to Temporal
    client = await Client.connect(
        os.getenv("TEMPORAL_ADDRESS", "localhost:7233"),
        namespace=os.getenv("TEMPORAL_NAMESPACE", "default")
    )

    # Create worker
    worker = Worker(
        client,
        task_queue=os.getenv("TEMPORAL_TASK_QUEUE", "coding-agent-queue"),
        workflows=[CodingAgentWorkflow],
        activities=[
            call_llm,
            analyze_code,
            read_file,
            write_file,
            list_files
        ]
    )

    print("Worker started. Listening for workflows...")
    await worker.run()

if __name__ == "__main__":
    asyncio.run(main())
```

**File: `src/api/main.py`**

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from temporalio.client import Client
from dotenv import load_dotenv
import os
import uuid

from ..workflows.coding_agent import CodingAgentWorkflow

load_dotenv()

app = FastAPI()
temporal_client = None

@app.on_event("startup")
async def startup():
    global temporal_client
    temporal_client = await Client.connect(
        os.getenv("TEMPORAL_ADDRESS", "localhost:7233"),
        namespace=os.getenv("TEMPORAL_NAMESPACE", "default")
    )

class TaskRequest(BaseModel):
    task: str
    repo_path: str

class ApprovalRequest(BaseModel):
    workflow_id: str
    decision: bool

@app.post("/start-task")
async def start_task(request: TaskRequest):
    """Start a coding agent task."""
    workflow_id = f"coding-agent-{uuid.uuid4()}"

    handle = await temporal_client.start_workflow(
        CodingAgentWorkflow.run,
        args=[request.task, request.repo_path],
        id=workflow_id,
        task_queue=os.getenv("TEMPORAL_TASK_QUEUE", "coding-agent-queue")
    )

    return {
        "workflow_id": workflow_id,
        "status": "started"
    }

@app.get("/status/{workflow_id}")
async def get_status(workflow_id: str):
    """Get workflow status and proposed changes."""
    try:
        handle = temporal_client.get_workflow_handle(workflow_id)

        # Query workflow
        status = await handle.query(CodingAgentWorkflow.get_status)
        proposed_changes = await handle.query(CodingAgentWorkflow.get_proposed_changes)

        return {
            "workflow_id": workflow_id,
            "status": status,
            "proposed_changes": proposed_changes
        }
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))

@app.post("/approve")
async def approve_changes(request: ApprovalRequest):
    """Approve or reject proposed changes."""
    try:
        handle = temporal_client.get_workflow_handle(request.workflow_id)

        # Send approval signal
        await handle.signal(CodingAgentWorkflow.approve_changes, request.decision)

        return {
            "workflow_id": request.workflow_id,
            "decision": "approved" if request.decision else "rejected"
        }
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))

@app.get("/result/{workflow_id}")
async def get_result(workflow_id: str):
    """Get final workflow result."""
    try:
        handle = temporal_client.get_workflow_handle(workflow_id)
        result = await handle.result()
        return result
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))
```

### 4.4 Running the Minimal Setup

#### Terminal 1: Start Temporal Dev Server

```bash
temporal server start-dev
```

#### Terminal 2: Start Worker

```bash
python worker.py
```

#### Terminal 3: Start API Server

```bash
uvicorn src.api.main:app --reload --port 8000
```

**Usage:**

```bash
# Start a task
curl -X POST http://localhost:8000/start-task \
  -H "Content-Type: application/json" \
  -d '{"task": "add type hints to all functions", "repo_path": "/path/to/repo"}'

# Response: {"workflow_id": "coding-agent-abc123", "status": "started"}

# Check status and get proposed changes
curl http://localhost:8000/status/coding-agent-abc123

# Approve changes
curl -X POST http://localhost:8000/approve \
  -H "Content-Type: application/json" \
  -d '{"workflow_id": "coding-agent-abc123", "decision": true}'

# Get final result
curl http://localhost:8000/result/coding-agent-abc123
```

### 4.5 Language Choice Comparison

| Criterion              | TypeScript                  | Python                                   | Go                      |
| ---------------------- | --------------------------- | ---------------------------------------- | ----------------------- |
| **AI/ML Ecosystem**    | Good (LangChain, some libs) | Excellent (OpenAI, Anthropic, LangChain) | Limited                 |
| **Development Speed**  | Fast                        | Fastest                                  | Moderate                |
| **Type Safety**        | Excellent                   | Good (with type hints)                   | Excellent               |
| **Performance**        | Good (Core SDK-based)       | Good (Core SDK-based)                    | Best                    |
| **SDK Maturity**       | Mature                      | Mature                                   | Most Mature             |
| **Community Examples** | Many                        | Many                                     | Most                    |
| **Async/Await**        | Native                      | Native                                   | Different model         |
| **Error Handling**     | Good                        | Excellent                                | Excellent               |
| **Deployment**         | Easy (Node.js)              | Easy                                     | Easiest (single binary) |

#### Recommendation for Coding Agents: Python

**Reasons:**

1. Best LLM SDK support (OpenAI, Anthropic, etc.)
2. Rich ecosystem for code analysis (AST tools)
3. Fast prototyping
4. Pydantic for data validation
5. Native async/await for clean code
6. Most AI developers familiar with Python

#### Alternative: TypeScript

- If team is primarily JavaScript/TypeScript
- If integrating with Node.js backend
- Similar SDK quality to Python

#### Alternative: Go

- If performance is critical bottleneck
- If team values strict typing and compilation
- If deploying to resource-constrained environments

### 4.6 Deployment Patterns

#### Development (Local)

```yaml
# docker-compose.yml
version: '3.8'

services:
  temporal:
    image: temporalio/auto-setup:latest
    ports:
      - '7233:7233'
      - '8080:8080'
    environment:
      - DB=postgresql
      - DB_PORT=5432
      - POSTGRES_USER=temporal
      - POSTGRES_PWD=temporal
      - POSTGRES_SEEDS=postgresql
    depends_on:
      - postgresql

  postgresql:
    image: postgres:13
    environment:
      POSTGRES_PASSWORD: temporal
      POSTGRES_USER: temporal
    ports:
      - '5432:5432'

  worker:
    build: .
    command: python worker.py
    depends_on:
      - temporal
    environment:
      - TEMPORAL_ADDRESS=temporal:7233
    volumes:
      - ./src:/app/src
      - ./repos:/app/repos # Mount local repos

  api:
    build: .
    command: uvicorn src.api.main:app --host 0.0.0.0 --port 8000
    ports:
      - '8000:8000'
    depends_on:
      - temporal
    environment:
      - TEMPORAL_ADDRESS=temporal:7233
```

**Start Everything:**

```bash
docker-compose up
```

#### Production (Kubernetes)

**Key Considerations:**

1. **Separate Worker Pools**: Different task queues for different resource needs
2. **Horizontal Scaling**: Multiple worker replicas
3. **Autoscaling**: KEDA (Kubernetes Event-Driven Autoscaler) for worker scaling
4. **Temporal Cloud**: Managed service eliminates server management

**Worker Deployment (Kubernetes):**

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: coding-agent-worker
spec:
  replicas: 3
  selector:
    matchLabels:
      app: coding-agent-worker
  template:
    metadata:
      labels:
        app: coding-agent-worker
    spec:
      containers:
        - name: worker
          image: coding-agent:latest
          command: ['python', 'worker.py']
          env:
            - name: TEMPORAL_ADDRESS
              value: 'temporal.temporal.svc.cluster.local:7233'
            - name: LLM_API_KEY
              valueFrom:
                secretKeyRef:
                  name: llm-secrets
                  key: api-key
          resources:
            requests:
              memory: '512Mi'
              cpu: '500m'
            limits:
              memory: '2Gi'
              cpu: '2000m'
```

**KEDA Autoscaler:**

```yaml
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: coding-agent-worker-scaler
spec:
  scaleTargetRef:
    name: coding-agent-worker
  minReplicaCount: 2
  maxReplicaCount: 20
  triggers:
    - type: temporal
      metadata:
        address: temporal.temporal.svc.cluster.local:7233
        taskQueue: coding-agent-queue
        threshold: '10' # Scale up if >10 tasks pending
```

### 4.7 Scalability Considerations from Day 1

#### Design Principles

##### 1. Stateless Workers

- Workers should not maintain local state
- All state in Temporal workflows
- Enables horizontal scaling

##### 2. Task Queue Partitioning

```python
# Different task queues for different resource needs
TASK_QUEUES = {
    "lightweight": "coding-agent-light",  # Quick analysis
    "compute": "coding-agent-compute",    # Heavy processing
    "gpu": "coding-agent-gpu"             # GPU-required tasks
}

# Start workflow on appropriate queue
await client.start_workflow(
    CodingAgentWorkflow.run,
    task_queue=TASK_QUEUES["compute"]
)
```

##### 3. Activity Idempotency

```python
@activity.defn
async def idempotent_file_write(file_path: str, content: str, checksum: str) -> dict:
    """
    Idempotent write: can be retried safely.
    """
    # Check if already written
    if os.path.exists(file_path):
        existing_checksum = calculate_checksum(file_path)
        if existing_checksum == checksum:
            return {"status": "already_written", "file_path": file_path}

    # Write file
    with open(file_path, 'w') as f:
        f.write(content)

    return {"status": "written", "file_path": file_path}
```

##### 4. Event History Limits

- Temporal has ~10K-50K event history limit per workflow
- Use `continue_as_new` for long-running workflows

```python
@workflow.defn
class LongRunningAgent:
    @workflow.run
    async def run(self, iteration: int = 0):
        # Process batch
        for i in range(100):
            await workflow.execute_activity(process_task)

        # Continue as new to reset event history
        if iteration < 1000:
            workflow.continue_as_new(iteration + 1)
```

##### 5. Monitoring from Day 1

```python
# Add metrics to activities
@activity.defn
async def monitored_activity():
    start_time = time.time()

    try:
        result = await do_work()
        duration = time.time() - start_time

        # Temporal automatically collects these metrics
        activity.heartbeat({"duration": duration, "status": "success"})

        return result
    except Exception as e:
        duration = time.time() - start_time
        activity.heartbeat({"duration": duration, "status": "error"})
        raise
```

##### 6. Cost Optimization

- Use Temporal Cloud (pay per use, no server management)
- Or self-host with proper resource sizing
- Workers scale to zero when idle (Kubernetes + KEDA)
- Activities timeout appropriately (don't waste resources)

---

## 5. Key Resources and Links

### Official Temporal Documentation

- **Temporal for AI**: <https://temporal.io/solutions/ai>
- **Workflow Documentation**: <https://docs.temporal.io/workflows>
- **TypeScript SDK**: <https://docs.temporal.io/develop/typescript>
- **Python SDK**: <https://docs.temporal.io/develop/python>
- **Go SDK**: <https://docs.temporal.io/develop/go>
- **Production Deployment**: <https://docs.temporal.io/production-deployment>

### Blog Posts and Tutorials

- **Orchestrating Ambient Agents**: <https://temporal.io/blog/orchestrating-ambient-agents-with-temporal>
- **Build Resilient Agentic AI**: <https://temporal.io/blog/build-resilient-agentic-ai-with-temporal>
- **Durable AI Agents with Pydantic**: <https://temporal.io/blog/build-durable-ai-agents-pydantic-ai-and-temporal>
- **OpenAI Agents SDK Integration**: <https://temporal.io/blog/announcing-openai-agents-sdk-integration>
- **Durable MCP**: <https://temporal.io/blog/durable-mcp-how-to-give-agentic-systems-superpowers>
- **Building Long-Running MCP Tools**: <https://temporal.io/blog/building-long-running-interactive-mcp-tools-temporal>

### GitHub Examples

- **Temporal AI Agent Demo**: <https://github.com/temporal-community/temporal-ai-agent>
- **Tutorial AI Agent**: <https://github.com/temporal-community/tutorial-temporal-ai-agent>
- **Docker Compose Setup**: <https://github.com/temporalio/docker-compose>
- **Go Samples**: <https://github.com/temporalio/samples-go>
- **TypeScript Samples**: <https://github.com/temporalio/samples-typescript>
- **Python Samples**: <https://github.com/temporalio/samples-python>

### AI Cookbook

- **Durable Agent with Tools**: <https://docs.temporal.io/ai-cookbook/durable-agent-with-tools>
- **Tool Calling (Python)**: <https://docs.temporal.io/ai-cookbook/tool-calling-python>

### Learn Temporal

- **AI Agent Tutorial**: <https://learn.temporal.io/tutorials/ai/durable-ai-agent/>

### Community and Support

- **Community Forum**: <https://community.temporal.io>
- **Discord**: <https://temporal.io/slack>
- **Stack Overflow**: Tagged with `temporal-workflow`

### Architecture References

- **Practical Temporal Architecture**: <https://mikhail.io/2020/10/practical-approach-to-temporal-architecture/>
- **Temporal Internal Architecture**:
  <https://medium.com/data-science-collective/system-design-series-a-step-by-step-breakdown-of-temporals-internal-architecture-52340cc36f30>
- **Worker Scaling**: <https://levelup.gitconnected.com/temporal-worker-architecture-and-scaling-af0c670ce6c1>

### MCP Integration

- **MCP Agent Framework**: <https://github.com/lastmile-ai/mcp-agent>
- **Temporal MCP Server**: <https://www.pulsemcp.com/servers/mocksi-temporal-workflows>

### Third-Party Resources

- **Agentic AI with Temporal (IntuitionLabs)**:
  <https://intuitionlabs.ai/articles/agentic-ai-temporal-orchestration>
- **Multi-Step Agent Orchestration (Kinde)**:
  <https://kinde.com/learn/ai-for-software-engineering/ai-devops/orchestrating-multi-step-agents-temporal-dagster-langgraph-patterns-for-long-running-work/>

---

## 6. Decision Matrix: Is Temporal Right for Your Coding Agent?

### Use Temporal If

✅ **Long-running workflows**: Tasks take minutes to hours (code analysis, refactoring, testing)
✅ **Human-in-the-loop required**: Approval gates for code changes
✅ **Reliability critical**: Cannot afford to lose progress on crashes
✅ **Complex orchestration**: Multiple steps with dependencies
✅ **State management needed**: Maintaining conversation context, task progress
✅ **Audit trail required**: Complete history of what agent did
✅ **Multi-agent coordination**: Multiple agents collaborating
✅ **External API calls**: LLM APIs, Git APIs, CI/CD systems
✅ **Retry logic needed**: LLM rate limits, transient failures
✅ **Timeout handling**: Operations with variable duration

### Consider Alternatives If

❌ **Simple synchronous tasks**: Single LLM call with immediate response
❌ **No state required**: Stateless request/response
❌ **Real-time only**: Sub-second latency requirements (Temporal adds ~10-100ms overhead)
❌ **No failure recovery needed**: Okay to restart from scratch on failures
❌ **Minimal infrastructure**: Can't run additional services

### Comparison with Alternatives

| Feature           | Temporal | LangGraph | Dagster | Plain Code |
| ----------------- | -------- | --------- | ------- | ---------- |
| Durability        | 5/5      | 3/5       | 4/5     | 1/5        |
| Human-in-the-loop | 5/5      | 2/5       | 3/5     | 2/5        |
| State Management  | 5/5      | 4/5       | 3/5     | 1/5        |
| Retry Logic       | 5/5      | 3/5       | 4/5     | 2/5        |
| Observability     | 5/5      | 2/5       | 4/5     | 1/5        |
| Agent-specific    | 3/5      | 5/5       | 2/5     | 1/5        |
| Setup Complexity  | 3/5      | 4/5       | 2/5     | 5/5        |
| Learning Curve    | 3/5      | 4/5       | 3/5     | 5/5        |

### Verdict for Coding Agents: Temporal is Excellent Choice

Coding agents benefit enormously from Temporal's strengths:

- Code changes take time (analysis, modification, testing)
- Human approval is often required before applying changes
- Must maintain state across multi-step processes
- Reliability is critical (can't lose work after 20 minutes of processing)
- Need complete audit trail of all code modifications

---

## 7. Best Practices Summary

### Workflow Design

1. **One workflow per user session or task**
2. **Keep workflows deterministic** (no random numbers, external calls in workflow code)
3. **Use activities for all external interactions** (LLM, APIs, file I/O)
4. **Implement continue-as-new** for workflows that might exceed event history limits
5. **Use child workflows** for bounded sub-processes, not code organization

### Activity Design

1. **Make activities idempotent** (safe to retry)
2. **Single responsibility** per activity
3. **Appropriate timeouts** (LLM: 2-5min, file ops: 30s, long tasks: 30min+)
4. **Use heartbeats** for long-running activities
5. **Structured error handling** (retryable vs. non-retryable errors)

### State Management

1. **Store all state in workflows** (not in worker memory)
2. **Use dataclasses/Pydantic models** for type-safe state
3. **Implement context compaction** for long conversations
4. **Separate conversation history from working context**
5. **Use queries for read-only state access**

### Human-in-the-Loop

1. **Use signals for user input** (async, non-blocking)
2. **Use queries for status checks** (sync, read-only)
3. **Set reasonable timeouts** for human responses (hours to days)
4. **Provide clear state visibility** (queries for pending approvals)
5. **Handle timeout gracefully** (don't leave workflows hanging)

### Error Handling

1. **Declarative retry policies** on activities
2. **Implement compensation/saga patterns** for multi-step operations
3. **Use circuit breakers** for unreliable external services
4. **Distinguish retryable from non-retryable** errors
5. **Log errors properly** (Temporal provides automatic logging)

### Security

1. **Never put secrets in workflow state** (use secure activity parameter passing)
2. **Validate all user inputs** in activities
3. **Implement authorization checks** before executing sensitive operations
4. **Use Temporal namespaces** for multi-tenancy
5. **Encrypt sensitive data** in transit and at rest

### Performance

1. **Use task queue partitioning** for different resource needs
2. **Implement worker pools** for different workload types
3. **Parallel execution** where possible (asyncio.gather, parallel child workflows)
4. **Appropriate activity batching** (e.g., embedding generation)
5. **Monitor workflow execution time** and optimize bottlenecks

### Deployment

1. **Start with Temporal Dev Server** for local development
2. **Use Docker Compose** for integration testing
3. **Consider Temporal Cloud** for production (managed, scales automatically)
4. **Implement KEDA autoscaling** if self-hosting on Kubernetes
5. **Monitor worker health** and task queue depths

---

## 8. Conclusion

Temporal.io is exceptionally well-suited for orchestrating AI coding agents with human-in-the-loop approval patterns.
Key advantages:

**Strengths:**

- Durable execution ensures no lost work on failures
- Built-in state management eliminates complex state handling code
- Signals/queries provide robust human interaction patterns
- Automatic retries handle LLM rate limits and transient failures
- Complete audit trail for compliance and debugging
- Production-proven (used by OpenAI, Snap, Twilio, etc.)
- Language flexibility (Python recommended for AI agents)

**Minimal Setup:**

- Single binary development server (temporal server start-dev)
- Python worker + FastAPI for simple yet powerful agent
- Docker Compose for local multi-service testing
- Scales from laptop to production seamlessly

**Recommended Architecture:**

```text
Temporal Workflow (orchestration)
    ↓
Activities (LLM calls, file ops, git ops)
    ↓
Signals (human approval)
    ↓
Queries (status monitoring)
```

**Next Steps:**

1. Set up local Temporal development server
2. Implement minimal coding agent workflow (provided above)
3. Add human approval pattern via signals
4. Deploy worker and API server
5. Test with real coding tasks
6. Scale to production (Temporal Cloud or self-hosted)

The combination of Temporal's durable execution, Python's AI ecosystem, and Model Context Protocol (MCP) integration
creates a powerful, production-ready platform for autonomous coding agents with human oversight.
