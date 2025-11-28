Feature: Task Execution Workflow
  As a developer
  I want to execute coding tasks through AI agents
  So that repetitive coding work is automated

  Background:
    Given the orchestrator is running
    And the Temporal server is available

  Scenario: Successfully execute a simple task
    Given a GitHub issue exists with label "agent-task"
    When I trigger the task execution workflow
    Then the workflow should fetch the task context
    And the workflow should discover available tools
    And the workflow should execute the Claude agent
    And the workflow should request approval for changes
    When I approve the proposed changes
    Then the changes should be applied
    And a pull request should be created

  Scenario: Reject proposed changes
    Given a GitHub issue exists with label "agent-task"
    And a task execution workflow is awaiting approval
    When I reject the proposed changes with reason "Changes don't match requirements"
    Then the workflow should complete with status "rejected"
    And no pull request should be created

  Scenario: Cancel a running workflow
    Given a task execution workflow is running
    When I cancel the workflow with reason "No longer needed"
    Then the workflow should complete with status "cancelled"
    And partial results should be preserved

  Scenario: Handle agent failure gracefully
    Given a GitHub issue exists with label "agent-task"
    And the Claude agent will fail
    When I trigger the task execution workflow
    Then the workflow should retry the agent execution
    And after max retries the workflow should fail
    And the task status should be updated to "failed"

  Scenario: Approval timeout
    Given a GitHub issue exists with label "agent-task"
    And a task execution workflow is awaiting approval
    When the approval timeout expires
    Then the workflow should complete with status "failed"
    And the error should indicate "Approval timeout"
