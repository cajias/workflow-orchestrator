Feature: MCP Tree View
  As a workflow designer
  I want to see and interact with MCP servers and tools in a tree view
  So that I can add them to my workflow

  Background:
    Given the web application is running at "http://localhost:3000"

  Scenario: Navigate to workflow editor from homepage
    Given I am on the "homepage"
    When I click the "New Workflow button"
    Then I should be on the workflow editor page
    And the URL should be "/workflows/new"

  Scenario: View Add Nodes section in left sidebar
    Given I am on the "workflow editor"
    Then I should see the left sidebar
    And I should see a heading "Add Nodes"
    And I should see 7 node creation buttons:
      | Button Label           | Color  |
      | + Agent Task           | blue   |
      | + Tool                 | orange |
      | + Sequence             | green  |
      | + Parallel             | purple |
      | + Conditional          | yellow |
      | + Sequence Container   | green  |
      | + Parallel Container   | purple |

  Scenario: View MCP Tools section with servers
    Given I am on the "workflow editor"
    Then I should see a heading "MCP Tools"
    And I should see a search box with placeholder "Search tools..."
    And I should see at least 1 MCP server in the list
    And each server should display:
      | Element          |
      | Chevron icon     |
      | Server name      |
      | Status badges    |

  Scenario: Expand and collapse MCP server
    Given I am on the "workflow editor"
    When I click the "server header"
    Then the chevron should rotate to point down
    And I should see a list of tools under the server
    And the tools should be indented
    When I click the "server header"
    Then the chevron should rotate to point right
    And the tools list should be hidden

  Scenario: Search for tools by name
    Given I am on the "workflow editor"
    Then I should see the MCP tools search box
    When I type "fetch" in the search box
    Then I should see only servers/tools containing "fetch"
    And servers without matching tools should be hidden

  Scenario: Search with no results
    Given I am on the "workflow editor"
    Then I should see the MCP tools search box
    When I type "xyz123nonexistent" in the search box
    Then I should see an empty state
    And I should see the message "No tools match your search"

  Scenario: Clear search to show all servers
    Given I am on the "workflow editor"
    And I have searched for "fetch"
    And some servers are filtered out
    When I clear the search box
    Then all servers should be visible again

  Scenario: Drag tool from MCP tree to canvas
    Given I am on the "workflow editor"
    And I have expanded an MCP server with tools
    When I drag a tool from the server to the canvas
    Then a new tool node should appear on the canvas
    And the node should be positioned where I dropped it

  Scenario: Multiple servers can be expanded simultaneously
    Given I am on the "workflow editor"
    And I should see at least 2 MCP servers in the list
    When I expand the first server
    And I expand the second server
    Then both servers should show their tools lists
    And both should remain expanded

  Scenario: MCP Tools section shows loading state
    Given I am on the "workflow editor" during initial load
    Then I should see a loading spinner in the MCP Tools section
    And I should see "Loading..." text

  @error-handling
  Scenario: MCP Tools section shows error state
    Given the MCP API is unavailable
    When I am on the "workflow editor"
    Then I should see an error message in the MCP Tools section
    And the error message should contain "Failed to load" or similar text

  Scenario: Server status badges are displayed correctly
    Given I am on the "workflow editor"
    When I click the "server header"
    Then the server should display appropriate status badges
    And badges should include "Enabled" or "Disabled"
    And badges may include "OAuth" if OAuth is configured
    And badges may include "Secret" if secrets are required

  Scenario: Tools are draggable with cursor feedback
    Given I am on the "workflow editor"
    And I have expanded an MCP server with tools
    When I hover over a tool
    Then the cursor should change to indicate it's draggable
    And the tool background should change on hover
