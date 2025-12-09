Feature: Workflow Editor - Phase 2 Implementation
  As a workflow designer
  I want to use the Phase 2 features
  So that I can build workflows with MCP tools, containers, and properties

  Background:
    Given the web application is running

  @smoke
  Scenario: Workflow editor page loads successfully
    When I navigate to the workflow editor at "/workflows/new"
    Then the page should load without errors
    And I should see the workflow editor interface

  @mcp-tree
  Scenario: MCP Tree View is visible in left sidebar
    Given I am on the "workflow editor"
    Then I should see "MCP Tools" heading in the left sidebar
    And I should see the MCP tools search box

  @mcp-tree
  Scenario: MCP Tree shows loading state initially
    Given I am on the "workflow editor" during initial load
    Then I should see a loading indicator in the MCP section

  @mcp-tree @happy-path
  Scenario: MCP servers are listed and can be expanded
    Given I am on the "workflow editor"
    And MCP servers have loaded
    When I expand an MCP server
    Then I should see the server's tools listed below it
    And the chevron icon should rotate to indicate expanded state

  @mcp-tree
  Scenario: Search filters MCP tools
    Given I am on the "workflow editor"
    And MCP servers have loaded
    When I type "create" in the MCP search box
    Then only tools matching "create" should be visible

  @properties-panel
  Scenario: Properties panel is hidden by default
    Given I am on the "workflow editor"
    Then the properties panel should not be visible

  @properties-panel @happy-path
  Scenario: Clicking a node opens the properties panel
    Given I am on the "workflow editor"
    And I have added a node to the canvas
    When I click the "node"
    Then the properties panel should slide in from the right
    And I should see "Properties" in the panel header

  @properties-panel
  Scenario: Properties panel shows node details
    Given I am on the "workflow editor"
    And I have selected an agent node
    When the properties panel is open
    Then I should see editable fields for the node properties

  @properties-panel
  Scenario: Closing properties panel hides it
    Given I am on the "workflow editor"
    And the properties panel is open
    When I click the close button on the properties panel
    Then the properties panel should slide out

  @container-drag-drop
  Scenario: Containers are visible on the canvas
    Given I am on the "workflow editor"
    When I add a sequence container to the canvas
    Then the container should appear on the canvas
    And it should be visually distinct as a container

  @container-drag-drop @happy-path
  Scenario: Dragging a node into a container auto-positions it
    Given I am on the "workflow editor"
    And I have a sequence container on the canvas
    And I have a task node on the canvas
    When I drag the task node into the container
    Then the task node should be positioned inside the container
    And the container should resize to fit the node

  @integration
  Scenario: Full workflow creation with Phase 2 features
    Given I am on the "workflow editor"
    When I create a new workflow with:
      | Component Type       | Action                    |
      | Sequence Container   | Add to canvas             |
      | Agent Task          | Add inside container      |
      | MCP Tool            | Drag from tree to canvas  |
    Then the workflow should be created successfully
    And all components should be properly positioned
