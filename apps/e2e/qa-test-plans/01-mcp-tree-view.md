# Test Plan: MCP Tree View

## Instructions for ChatGPT Tester

You are testing the MCP Tree View feature in the Workflow Editor. Follow the instructions below as if you're a real user interacting with the application. Report back exactly what you observe - what you see, what happens when you click things, etc.

**Think like a user:** You're looking at a webpage and interacting with buttons, text fields, and other UI elements.

---

## Test 1.1: Basic MCP Tree View Rendering

### Step 1: Navigate to Workflow Editor

**Starting point:** You are at `http://localhost:3000` (the homepage)

**What to do:**

1. Look at the page - what do you see?
2. Find a button labeled "New Workflow"
3. Click on the "New Workflow" button

**What should happen:**

- You should be taken to a new page (the workflow editor)
- The URL should change to `/workflows/new`

**Report what you observe:**

```
✓ PASS: I see "New Workflow" button on the homepage
✓ PASS: Clicking it navigates to /workflows/new
✗ FAIL: I don't see a "New Workflow" button
⚠ ISSUE: Button exists but [describe issue]
```

---

### Step 2: Identify the Left Sidebar

**What to do:**

- Look at the workflow editor page
- Find the left sidebar (should be on the left side of the screen)

**What you should see:**

- A panel/sidebar on the left side of the page
- It should have two main sections

**Report:**

- Describe what you see on the left side of the page
- Is there a clear sidebar? What color is it?
- What sections or headings do you see?

---

### Step 3: Check "Add Nodes" Buttons

**What to do:**

- Look at the top of the left sidebar
- Find the section with node creation buttons

**What you should see:**

- A label or heading that says "Add Nodes"
- Several colored buttons below it
- Each button should have a label like "+ Agent Task", "+ Tool", etc.

**Report:**

```
✓ PASS: I see "Add Nodes" heading
✓ PASS: I see 7 buttons below it
✓ PASS: Button labels are: [list all button labels you see]
✓ PASS: Buttons are colored (different colors for different types)
✗ FAIL: No "Add Nodes" section visible
⚠ ISSUE: Section exists but [describe what's wrong]
```

---

### Step 4: Check "MCP Tools" Section

**What to do:**

- Scroll down in the left sidebar (if needed)
- Find the "MCP Tools" section

**What you should see:**

- A label or heading that says "MCP Tools"
- A search text box
- A list of servers below the search box

**Report:**

```
✓ PASS: I see "MCP Tools" heading
✓ PASS: I see a search box below the heading
✓ PASS: Search box has placeholder text: [quote the placeholder text]
✗ FAIL: No "MCP Tools" section visible
⚠ ISSUE: Section exists but [describe problem]
```

---

### Step 5: Check Server List

**What to do:**

- Look at the list below the search box in "MCP Tools"
- Count how many servers you see
- Note the name of each server

**What you should see:**

- One or more server entries
- Each server should display:
  - A small arrow/chevron icon (▶)
  - The server name (in bold or prominent text)
  - Small colored badges/labels (like "OAuth", "Secret", "Enabled", etc.)

**Report:**

```
✓ PASS: I see [X] servers in the list
✓ PASS: Server names: [list each server name]
✓ PASS: Each server has a chevron icon (▶ or similar)
✓ PASS: Each server has colored badges showing status
✗ FAIL: No servers visible (empty list)
⚠ ISSUE: Servers visible but [describe problem]
```

**Special cases:**

- If you see a loading spinner: Report "⚠ LOADING: Servers are still loading"
- If you see an error message: Report "✗ ERROR: [quote the error message]"
- If you see "No MCP servers available": Report this exact message

### Visual Check

**Describe the styling:**

- What color is the panel background?
- How wide is the panel (estimate in pixels or describe)?
- Are the server names easy to read?
- Does the styling look consistent and professional?

---

## Test 1.2: Server Expansion and Collapse

### Prerequisites

You should still be on the workflow editor page from Test 1.1

### What to Test

**Step 1: Find a collapsed server**

- Look at the servers in the MCP tree view
- Find a server with a chevron pointing right (→)
- Note the server name

**Step 2: Expand the server**

- Click on the server name or the chevron
- Observe what happens

**Report:**

- Did the chevron rotate? What direction is it pointing now?
- Did a list of tools appear under the server?
- How many tools are shown?
- What are the names of the tools?
- Are the tools indented under the server?
- Did the expansion happen smoothly or did it jump/flicker?

**Example Response:**

```
✓ PASS: Clicked "Example Server" and chevron rotated from → to ↓
✓ PASS: 5 tools appeared under the server: "FetchData", "TransformData", "StoreData", "ValidateData", "ExportData"
✓ PASS: Tools are indented 16px under the server
✓ PASS: Expansion was smooth with animation
✗ FAIL: Tools list did not appear after clicking
⚠ ISSUE: Tools appeared but [describe problem]
```

**Step 3: Collapse the server**

- Click on the same expanded server again
- Observe what happens

**Report:**

- Did the chevron rotate back to →?
- Did the tools list disappear?
- Was the animation smooth?

**Step 4: Test multiple servers**

- Expand 2-3 different servers simultaneously
- Report: Can multiple servers be expanded at the same time?

---

## Test 1.3: Search Functionality

### Prerequisites

You should be on the workflow editor with the MCP tree visible

### What to Test

**Step 1: Clear search test**

- Look at the search input box at the top of the MCP tree
- Click inside the search box
- Type: `fetch`

**Report after typing:**

- What happened to the server list?
- Which servers are still visible?
- Which tools are visible under each server?
- Did the filtering happen as you typed, or after you finished?
- Was there any delay?

**Expected behavior:** Only servers/tools with "fetch" in their name should be visible

**Example Response:**

```
✓ PASS: Filtering happened as I typed (live search)
✓ PASS: Only 2 servers visible: "Example Server" (has "FetchData" tool) and "API Server" (has "WebFetch" tool)
✓ PASS: Only matching tools shown under each server
✗ FAIL: Search didn't filter anything, all servers still visible
⚠ ISSUE: Search filtered but [describe unexpected behavior]
```

**Step 2: Case sensitivity test**

- Clear the search box
- Type: `FETCH` (all caps)

**Report:**

- Did the search work the same as lowercase "fetch"?
- Are the same servers/tools visible?

**Step 3: Partial match test**

- Clear the search box
- Type: `ata` (should match "FetchData", "TransformData", "StoreData")

**Report:**

- What servers/tools are visible now?
- Did it find partial matches within words?

**Step 4: No results test**

- Clear the search box
- Type: `xyz123` (should match nothing)

**Report:**

- What do you see in the tree view?
- Is there an empty state message?
- What does the message say?

**Step 5: Clear search**

- Look for a clear button (×) in the search box
- Click it OR delete all text manually

**Report:**

- Did all servers reappear?
- Are they in the same expanded/collapsed state as before?

---

## Test 1.4: Drag MCP Tool to Canvas

### Prerequisites

You should be on the workflow editor with MCP tree visible and at least one server expanded showing tools

### What to Test

**Step 1: Prepare**

- Expand a server to see its tools
- Look at the main canvas area (the large area to the right of the MCP tree)
- Note: Is the canvas empty or are there already some nodes?

**Step 2: Drag a tool**

- Find a tool in the MCP tree (e.g., "FetchData")
- Click and HOLD the mouse button on the tool name
- While holding, drag your cursor over to the canvas area (move right)
- Observe what happens during the drag

**Report during drag:**

- Does the cursor change appearance?
- Do you see a "ghost" or preview of what you're dragging?
- When you hover over the canvas, do you see any visual indication of where it will drop?

**Step 3: Drop the tool**

- Release the mouse button while over the canvas
- Observe what happens

**Report after drop:**

- Was a new node created on the canvas?
- What does the node look like? Describe it (shape, color, text)
- What text/label is shown on the node?
- Where is the node positioned? (near where you dropped it?)
- Did anything else happen? (e.g., properties panel opened, node got selected)

**Example Response:**

```
✓ PASS: Cursor changed to "grabbing" during drag
✓ PASS: Saw drag preview showing "FetchData"
✓ PASS: Canvas showed drop indicator when hovering
✓ PASS: New task node created at drop position
✓ PASS: Node labeled "FetchData" and appears selected (highlighted border)
✓ PASS: Properties panel opened on the right showing node details
✗ FAIL: Nothing happened when I dropped the tool
✗ FAIL: Got an error message: [describe error]
⚠ ISSUE: Node created but [describe unexpected behavior]
```

**Step 4: Drag multiple tools**

- Drag 2-3 more tools from the MCP tree to different positions on the canvas
- Report: Does each drag-and-drop work the same way?

---

## Test 1.5: Drag MCP Server to Canvas

### Prerequisites

You should be on the workflow editor with MCP tree visible

### What to Test

**Step 1: Drag an entire server**

- In the MCP tree, find a server entry (the parent, not a tool)
- Click and hold on the server NAME (not the chevron/arrow)
- Drag it to the canvas

**Report:**

- Were you able to drag the server? Or did it just expand/collapse?
- If draggable, what happened when you dropped it on the canvas?
- What type of node was created? Describe it
- Does it look different from a tool node?

**Expected:** Should be able to drag entire server to canvas, creating an MCP Server node

---

## Test 1.6: Error Handling - API Failure

### Prerequisites

You should be on the workflow editor

### What to Test

**Note:** This test checks what happens when the backend is unavailable. If you can't actually test this (because you're ChatGPT), describe what you EXPECT to see based on the UI.

**Scenario: Backend is down**
If the MCP API fails to load:

**Report what you observe:**

- Do you see any error message in the MCP tree panel?
- What does the error message say?
- Is there a retry button?
- Can you still use the rest of the application (canvas, etc.)?
- Are there any console errors? (Check browser console with F12)

**Example Response:**

```
✓ PASS: Clear error message shown: "Failed to load MCP servers. Please try again."
✓ PASS: Retry button visible and clickable
✓ PASS: Rest of application still functional
✗ FAIL: Application crashed/froze
⚠ ISSUE: Error shown but message is unclear: [quote the message]
```

---

## Test 1.7: Keyboard Navigation

### Prerequisites

You should be on the workflow editor with MCP tree visible

### What to Test

**Step 1: Tab to MCP tree**

- Click somewhere outside the MCP tree first
- Press the Tab key multiple times until focus reaches the MCP tree

**Report:**

- Does a visible focus indicator (outline) appear on the MCP tree elements?
- Which element gets focused first?
- What color/style is the focus indicator?

**Step 2: Navigate with keyboard**

- Use Arrow keys (Up/Down) to move between servers
- Press Enter on a collapsed server

**Report:**

- Do arrow keys navigate between servers?
- Does Enter key expand/collapse servers?
- Can you navigate to tools using arrow keys when server is expanded?
- Can you tab into the search box?

**Step 3: Keyboard shortcuts**

- Try pressing Escape

**Report:**

- Does Escape do anything? (might close panels, clear focus, etc.)

---

## Test 1.8: Visual Styling and Responsiveness

### Prerequisites

You should be on the workflow editor

### What to Test

**Step 1: Resize browser window**

- Make your browser window narrower (try 1280px width)
- Then wider (try 1920px width)

**Report:**

- Does the MCP tree panel stay visible at all sizes?
- Does it resize, or does it stay a fixed width?
- At narrow widths, does anything break or overlap?

**Step 2: Scroll test**

- If you have many servers/tools (10+), scroll within the MCP tree panel

**Report:**

- Does scrolling work smoothly?
- Is there a visible scrollbar?
- Does content get clipped or is everything accessible?

---

## Test 1.9: Performance Check

### Prerequisites

You should be on the workflow editor

### What to Test

**Step 1: Rapid interactions**

- Rapidly expand and collapse several servers (click fast)
- Type quickly in the search box and delete quickly

**Report:**

- Does the UI keep up with your actions?
- Do you notice any lag or delay?
- Do animations complete smoothly or do they stutter?
- Does typing in the search feel responsive?

**Step 2: Many operations**

- Expand all servers
- Drag 5-10 tools to canvas
- Refresh the MCP tree

**Report:**

- Does everything still work smoothly?
- Any noticeable slowdown?
- Any console errors?

---

## Summary Report Format

After completing all tests, provide a summary:

```
## MCP Tree View Test Summary

**Tests Passed:** X/9
**Tests Failed:** X/9
**Issues Found:** X

### Critical Issues (Blockers):
1. [Description of critical issue]

### Major Issues:
1. [Description of major issue]

### Minor Issues:
1. [Description of minor issue]

### What Works Well:
1. [Positive feedback]

### Recommendations:
1. [Suggestions for improvement]
```

---

## For Claude Code (Me)

Based on ChatGPT's test report, I will:

1. Identify which tests failed
2. Locate the relevant code files
3. Analyze the issues reported
4. Implement fixes
5. Ask ChatGPT to re-test specific scenarios

**Key files to check if issues found:**

- `apps/web/src/components/editor/McpTreeView.tsx`
- `apps/web/src/hooks/useMcpData.ts`
- `apps/web/src/lib/api.ts`
- `apps/web/src/components/editor/FlowCanvas.tsx`
