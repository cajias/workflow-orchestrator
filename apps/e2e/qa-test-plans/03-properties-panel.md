# Test Plan: Properties Panel

## Feature Overview

The Properties Panel is an inline side panel that opens when a node or edge is selected, replacing the previous modal-based editing approach. It provides a dedicated space for viewing and editing node/edge properties with collapsible sections for better organization.

**Key Features:**

- Slide-in panel from right side (320px width)
- Node properties editing
- Edge properties editing
- Collapsible sections
- Auto-save on changes
- Close button and background click to close

---

## Test 3.1: Panel Open/Close

**Objective:** Verify properties panel opens and closes correctly

**Test Case 1a: Open Panel By Selecting Node**

**Steps:**

1. Load workflow editor with blank canvas
2. Create a task node
3. Click on the task node to select it
4. Observe properties panel behavior

**Expected Results:**

- ✓ Properties panel slides in from right side
- ✓ Slide animation smooth (300ms duration)
- ✓ Panel width: 320px
- ✓ Panel overlays canvas (doesn't push content)
- ✓ Panel header shows "Node Properties"
- ✓ Close button (×) visible in top-right
- ✓ Node properties displayed in panel content area
- ✓ Canvas remains interactive (can pan/zoom)

---

**Test Case 1b: Close Panel By Clicking Background**

**Steps:**

1. With panel open (node selected)
2. Click on canvas background (empty area)
3. Observe panel behavior

**Expected Results:**

- ✓ Node deselected
- ✓ Properties panel slides out to right (close animation)
- ✓ Animation smooth (300ms duration)
- ✓ Panel completely hidden after animation
- ✓ No layout shift in canvas

---

**Test Case 1c: Close Panel With Close Button**

**Steps:**

1. With panel open (node selected)
2. Click the × button in panel header
3. Observe behavior

**Expected Results:**

- ✓ Panel closes with slide animation
- ✓ Node remains selected on canvas (selection highlight stays)
- ✓ Panel hidden after close

---

**Test Case 1d: Switch Between Nodes**

**Steps:**

1. Select Node A (panel opens with Node A properties)
2. Click Node B without closing panel
3. Observe panel behavior

**Expected Results:**

- ✓ Panel remains open (doesn't close and reopen)
- ✓ Panel content updates to show Node B properties
- ✓ Smooth transition (no flickering)
- ✓ Update happens within 100ms
- ✓ Previous unsaved changes to Node A saved automatically

---

**Test Case 1e: Open Panel By Selecting Edge**

**Steps:**

1. Create two nodes connected by an edge
2. Click on the edge to select it
3. Observe panel behavior

**Expected Results:**

- ✓ Panel slides in from right
- ✓ Panel header shows "Edge Properties"
- ✓ Edge properties displayed
- ✓ Different fields than node properties

---

**Test Case 1f: Close Panel With Escape Key**

**Steps:**

1. With panel open
2. Press Escape key
3. Observe behavior

**Expected Results:**

- ✓ Panel closes
- ✓ Selection cleared
- ✓ Focus returns to canvas

**Pass Criteria:** Panel opens/closes smoothly, multiple interaction methods work

---

## Test 3.2: Node Properties Display

**Objective:** Verify correct properties displayed for different node types

**Test Case 2a: Task Node Properties**

**Steps:**

1. Create a task node
2. Select it to open properties panel
3. Examine displayed fields

**Expected Results:**

**Basic Information Section:**

- ✓ Node ID field (read-only, gray background)
  - Format: `task-{uuid}`
  - Copyable (click to copy to clipboard)
- ✓ Label field (text input, editable)
  - Current value shown
  - Placeholder: "Enter task label"
- ✓ Description field (textarea, editable)
  - Multiline support
  - Placeholder: "Enter task description"
  - Auto-resize to content

**Node Configuration Section (Collapsible):**

- ✓ Section header with chevron
- ✓ Tool Selection dropdown (if MCP-based task)
  - Lists available tools from configured servers
  - Current selection highlighted
- ✓ Position fields:
  - X position (number input)
  - Y position (number input)
  - Min value: 0
  - Step: 1

**Styling Section (Collapsible):**

- ✓ Background Color picker
- ✓ Border Color picker
- ✓ Border Width slider (1-5px)
- ✓ Border Style dropdown (solid, dashed, dotted)

**Field Specifications:**

- All labels properly associated with inputs
- Required fields marked with asterisk (\*)
- Validation errors shown inline
- Help text available (ℹ️ icon)

---

**Test Case 2b: Sequence Container Properties**

**Steps:**

1. Create a sequence container
2. Select it
3. Examine properties panel

**Expected Results:**

**Basic Information:**

- ✓ Container ID (read-only)
- ✓ Label (editable)
- ✓ Description (editable)

**Container Configuration:**

- ✓ Container Type: "Sequence" (read-only)
- ✓ Child Nodes list (read-only):
  - Shows all child node IDs/labels
  - Clickable to select that child
  - Count: "3 child nodes"
- ✓ Position X, Y (editable)
- ✓ Size Width, Height (read-only, auto-calculated)

**Layout Settings:**

- ✓ Child Spacing: 150px (editable, number input)
- ✓ Padding: 50px (editable, number input)

---

**Test Case 2c: Parallel Container Properties**

**Steps:**

1. Create a parallel container
2. Select it
3. Examine properties

**Expected Results:**

- ✓ All fields same as Sequence Container
- ✓ Additional field: "Max Concurrent Tasks" (number input)
  - Default: 0 (unlimited)
  - Min: 0
  - Step: 1
- ✓ Container Type shows "Parallel"

---

**Test Case 2d: MCP Server Node Properties**

**Steps:**

1. Drag MCP server from tree view to canvas
2. Select the created server node
3. Examine properties

**Expected Results:**

**Server Information:**

- ✓ Server ID (read-only)
- ✓ Server Name (editable)
- ✓ Server URL (editable, URL format validation)
- ✓ Status indicator (connected/disconnected)

**Server Configuration:**

- ✓ Available Tools list (read-only)
  - Shows all tools provided by this server
  - Count display
- ✓ Connection settings (expand/collapse)
  - Timeout (number input)
  - Retry count (number input)

**Pass Criteria:** All property fields displayed correctly based on node type

---

## Test 3.3: Node Property Editing

**Objective:** Verify editing node properties updates the node correctly

**Test Case 3a: Edit Text Fields**

**Steps:**

1. Select a task node (label: "Task 1", description: "")
2. Click in Label field
3. Change label to "My Custom Task"
4. Tab to Description field
5. Enter "This task fetches data from API"
6. Click outside panel or press Enter

**Expected Results:**

**During Editing:**

- ✓ Field focus indicated (blue border)
- ✓ Cursor in field
- ✓ Existing text selectable

**After Editing:**

- ✓ Node label on canvas updates to "My Custom Task"
- ✓ Update happens within 300ms of losing focus
- ✓ Description saved (visible in tooltip on hover)
- ✓ Undo/redo works (Cmd+Z / Cmd+Shift+Z)

**Debouncing:**

- ✓ Updates debounced while typing (wait 300ms after last keystroke)
- ✓ Immediate update on blur (focus leaves field)

---

**Test Case 3b: Edit Number Fields**

**Steps:**

1. Select node (currently at position x: 100, y: 200)
2. Change Position X to 500
3. Change Position Y to 300
4. Tab out of field

**Expected Results:**

- ✓ Node moves to new position (500, 300) on canvas
- ✓ Movement smooth (animated over 200ms)
- ✓ Position update reflected in canvas
- ✓ Can undo position change

**Validation:**

- ✓ Non-numeric input rejected (e.g., typing "abc" shows error)
- ✓ Negative values allowed (for off-screen positioning)
- ✓ Very large values accepted (9999+)

---

**Test Case 3c: Edit Color Fields**

**Steps:**

1. Select node
2. Click Background Color picker
3. Choose red color (#FF0000)
4. Observe node update

**Expected Results:**

- ✓ Color picker modal opens
- ✓ Current color pre-selected
- ✓ Selecting new color immediately updates node background
- ✓ Color value shown in hex format (#FF0000)
- ✓ Can enter hex value manually
- ✓ Color picker supports:
  - Color palette
  - Hex input
  - RGB sliders
  - Opacity slider

---

**Test Case 3d: Edit Dropdown Fields**

**Steps:**

1. Select MCP task node
2. Find "Tool Selection" dropdown
3. Click dropdown
4. Select different tool from list
5. Observe update

**Expected Results:**

- ✓ Dropdown opens showing all available tools
- ✓ Current selection indicated (checkmark or highlight)
- ✓ Selecting new tool updates node data
- ✓ Node label may update to tool name
- ✓ Tool configuration fields update based on new tool

---

**Test Case 3e: Invalid Input Handling**

**Steps:**

1. Select node
2. Enter invalid data in various fields:
   - Label: Leave empty (if required)
   - Position X: Enter "abc" (non-number)
   - Server URL: Enter "invalid-url" (not a URL)

**Expected Results:**

- ✓ Validation errors shown inline below field
- ✓ Error message descriptive: "Position X must be a number"
- ✓ Field border turns red
- ✓ Save button disabled until errors fixed
- ✓ Can revert to previous valid value

---

**Test Case 3f: Auto-Save Behavior**

**Steps:**

1. Edit node label
2. Wait 300ms without further input
3. Switch to different node
4. Return to first node

**Expected Results:**

- ✓ Changes auto-saved after debounce period (300ms)
- ✓ No manual "Save" button required
- ✓ Switching nodes saves previous edits
- ✓ Changes persist when reselecting node
- ✓ Visual indicator during save (optional: saving spinner)

**Pass Criteria:** All field types editable, validation works, updates reflected on canvas

---

## Test 3.4: Edge Properties Display

**Objective:** Verify edge properties displayed correctly

**Steps:**

1. Create two task nodes (Node A, Node B)
2. Connect them with an edge (drag from A's output port to B's input port)
3. Click on the edge line to select it
4. Observe properties panel

**Expected Results:**

**Panel Header:**

- ✓ Title: "Edge Properties"
- ✓ Close button (×)

**Edge Information:**

- ✓ Edge ID (read-only)
  - Format: `edge-{uuid}`
- ✓ Source Node (read-only, clickable)
  - Shows: "Node A (task-abc123)"
  - Clicking switches to Node A properties
- ✓ Target Node (read-only, clickable)
  - Shows: "Node B (task-def456)"
  - Clicking switches to Node B properties

**Edge Configuration (Collapsible):**

- ✓ Label (text input, optional)
  - Appears as text on edge midpoint
  - Placeholder: "Enter edge label"
- ✓ Edge Type dropdown:
  - Options: default, conditional, error, success
  - Current selection shown
- ✓ Condition (text input, visible if type = conditional)
  - Placeholder: "e.g., status === 'approved'"
  - Monospace font for code
- ✓ Animated toggle (checkbox/switch)
  - Label: "Animate edge"
  - Default: off

**Edge Styling (Collapsible):**

- ✓ Stroke Color (color picker)
- ✓ Stroke Width (slider, 1-5px)
- ✓ Stroke Style (dropdown: solid, dashed, dotted)
- ✓ Arrow Style (dropdown: arrow, circle, diamond)

**Pass Criteria:** All edge fields displayed, source/target info correct

---

## Test 3.5: Edge Property Editing

**Objective:** Verify editing edge properties updates the edge

**Test Case 5a: Edit Edge Label**

**Steps:**

1. Select an edge (initially unlabeled)
2. Enter label: "Success Path"
3. Tab out of field
4. Observe edge on canvas

**Expected Results:**

- ✓ Label "Success Path" appears on edge midpoint
- ✓ Label has white background for readability
- ✓ Label font size: 12px
- ✓ Label updates immediately (< 300ms)

---

**Test Case 5b: Change Edge Type**

**Steps:**

1. Select edge (currently type: default)
2. Change type dropdown to "conditional"
3. Observe edge appearance

**Expected Results:**

- ✓ Edge changes to conditional style:
  - Line becomes dashed
  - Color changes to blue
- ✓ Condition field appears in panel
- ✓ Visual update immediate

**Edge Type Visual Differences:**

- **Default:** Solid line, gray (#999)
- **Conditional:** Dashed line, blue (#2563eb)
- **Error:** Solid line, red (#dc2626), thicker (3px)
- **Success:** Solid line, green (#16a34a)

---

**Test Case 5c: Add Condition To Edge**

**Steps:**

1. Select conditional edge
2. Enter condition: `output.status === "approved"`
3. Tab out
4. Observe edge

**Expected Results:**

- ✓ Condition stored in edge data
- ✓ Condition may display as tooltip on edge hover
- ✓ Syntax highlighting (optional)
- ✓ Validation for basic syntax errors (optional)

---

**Test Case 5d: Toggle Edge Animation**

**Steps:**

1. Select edge
2. Toggle "Animate edge" switch to ON
3. Observe edge on canvas
4. Toggle OFF
5. Observe edge

**Expected Results:**

- ✓ When ON: Dotted line moves along edge path (animation)
  - Animation speed: moderate (2s per cycle)
  - Smooth 60fps animation
- ✓ When OFF: Animation stops, edge static
- ✓ Toggle responds immediately

---

**Test Case 5e: Change Edge Styling**

**Steps:**

1. Select edge
2. Change stroke color to purple
3. Change stroke width to 4px
4. Change stroke style to dotted
5. Observe updates

**Expected Results:**

- ✓ Edge color updates to purple
- ✓ Edge width increases to 4px
- ✓ Edge pattern changes to dotted
- ✓ All changes reflected immediately
- ✓ Arrow style remains compatible with stroke changes

---

**Test Case 5f: Source/Target Navigation**

**Steps:**

1. Select edge connecting Node A → Node B
2. Click on "Source Node: Node A" in properties
3. Observe panel
4. Click back to edge
5. Click on "Target Node: Node B"
6. Observe panel

**Expected Results:**

- ✓ Clicking source switches panel to Node A properties
- ✓ Node A becomes selected on canvas
- ✓ Panel shows node properties, not edge properties
- ✓ Clicking target switches to Node B properties
- ✓ Easy navigation between connected nodes and edges

**Pass Criteria:** All edge properties editable, updates reflected visually

---

## Test 3.6: Collapsible Sections

**Objective:** Verify collapsible sections expand/collapse correctly

**Steps:**

1. Select a task node (properties panel opens)
2. Observe sections: "Node Configuration", "Styling"
3. Click "Node Configuration" header
4. Observe collapse animation
5. Click header again
6. Observe expand animation
7. Click "Styling" header (while "Node Configuration" is expanded)
8. Observe both sections

**Expected Results:**

**Initial State:**

- ✓ First section ("Node Configuration") expanded by default
- ✓ Other sections collapsed by default
- ✓ Chevron icons indicate state:
  - → (right arrow) when collapsed
  - ↓ (down arrow) when expanded

**Collapse Behavior:**

- ✓ Clicking header collapses section
- ✓ Chevron rotates from ↓ to →
- ✓ Section content smoothly animates to height: 0
- ✓ Animation duration: 200ms
- ✓ No content visible when collapsed

**Expand Behavior:**

- ✓ Clicking header expands section
- ✓ Chevron rotates from → to ↓
- ✓ Section content smoothly animates to full height
- ✓ Animation duration: 200ms
- ✓ All content visible when expanded

**Multiple Sections:**

- ✓ Multiple sections can be expanded simultaneously
- ✓ Expanding one doesn't collapse others
- ✓ Each section independent

**State Persistence:**

- ✓ Expansion states persist during session
- ✓ If "Styling" expanded, remains expanded when switching nodes
- ✓ States reset on page reload (default to first section expanded)

**Keyboard Accessibility:**

- ✓ Tab to section header
- ✓ Enter/Space key toggles expand/collapse
- ✓ Focus visible on header

**Pass Criteria:** Collapsible sections work smoothly, state independent

---

## Test 3.7: Multi-Selection Handling

**Objective:** Verify properties panel behavior with multiple nodes selected

**Test Case 7a: Select Multiple Nodes**

**Steps:**

1. Create 3 task nodes (Node A, Node B, Node C)
2. Click Node A (selects Node A)
3. Cmd+Click Node B (adds to selection)
4. Cmd+Click Node C (adds to selection)
5. Observe properties panel

**Expected Results:**

- ✓ All 3 nodes highlighted on canvas (selection border)
- ✓ Properties panel shows "Multiple Nodes Selected" header
- ✓ Panel displays message: "3 nodes selected"
- ✓ Only common properties shown:
  - Properties that all selected nodes share
  - Example: Position X, Position Y, Background Color

**Common Properties Displayed:**

- ✓ Label field shows:
  - If all nodes have same label: that label
  - If nodes have different labels: "(multiple values)" placeholder
- ✓ Position fields show:
  - If all nodes at same position: that position
  - If different positions: "(multiple values)"

---

**Test Case 7b: Edit Common Property**

**Steps:**

1. With 3 nodes selected (Node A, B, C)
2. Change Background Color to blue
3. Observe all nodes

**Expected Results:**

- ✓ All 3 nodes update to blue background
- ✓ Update happens simultaneously
- ✓ Change saved for all nodes
- ✓ Can undo to revert all nodes

---

**Test Case 7c: Edit Property With Multiple Values**

**Steps:**

1. Nodes A, B, C selected (all have different labels)
2. Label field shows "(multiple values)"
3. Type new label: "Batch Task"
4. Press Enter

**Expected Results:**

- ✓ All 3 nodes relabeled to "Batch Task"
- ✓ Previous labels overwritten
- ✓ Confirmation dialog (optional): "Change label for all 3 nodes?"

---

**Test Case 7d: Select Nodes of Different Types**

**Steps:**

1. Select Task node
2. Cmd+Click Sequence Container
3. Observe properties panel

**Expected Results:**

- ✓ Panel shows "Multiple Items Selected"
- ✓ Only universal properties shown:
  - Position X, Y
  - Maybe: delete button
- ✓ Type-specific properties hidden (tool selection, child nodes, etc.)
- ✓ Message: "Selected items have different types. Only common properties shown."

---

**Test Case 7e: Select Mix of Nodes and Edges**

**Steps:**

1. Select Node A
2. Cmd+Click an edge
3. Observe panel

**Expected Results:**

- ✓ Panel shows "Multiple Items Selected"
- ✓ Message: "Cannot edit nodes and edges simultaneously"
- ✓ OR: Very limited properties (delete only)

**Pass Criteria:** Multi-selection handled gracefully, common property editing works

---

## Test 3.8: Empty State

**Objective:** Verify properties panel empty state when nothing selected

**Test Case 8a: No Selection**

**Steps:**

1. Open workflow editor
2. Don't select any nodes/edges
3. Observe properties panel state

**Expected Results:**

- ✓ Panel closed/hidden (slide-out position)
- ✓ OR: Panel shows empty state content:
  - Icon: 📋 or similar
  - Message: "Select a node or edge to view properties"
  - Instruction text: "Click any element on the canvas"
- ✓ No errors in browser console
- ✓ Panel doesn't flicker or partially render

---

**Test Case 8b: Deselect Current Selection**

**Steps:**

1. Node selected (panel open)
2. Click canvas background to deselect
3. Observe panel

**Expected Results:**

- ✓ Panel slides out (close animation)
- ✓ OR: Panel shows empty state
- ✓ No lingering content from previous selection
- ✓ Smooth transition

**Pass Criteria:** Empty state clear and informative, no visual glitches

---

## Test 3.9: Keyboard Navigation

**Objective:** Verify properties panel is fully keyboard accessible

**Steps:**

1. Select node (panel opens)
2. Press Tab key
3. Observe focus movement through panel fields
4. Use Arrow keys, Enter, Space as appropriate
5. Edit fields with keyboard only
6. Press Escape to close panel

**Expected Results:**

**Tab Order:**

- ✓ Focus starts at first editable field (Label)
- ✓ Tab moves focus through fields in logical order:
  1. Label
  2. Description
  3. Node Configuration section header (if collapsed)
  4. Tool Selection dropdown (if expanded)
  5. Position X
  6. Position Y
  7. Styling section header
  8. Background Color (if expanded)
  9. Close button (×)
- ✓ Shift+Tab moves backwards

**Focus Indicators:**

- ✓ Clearly visible focus ring on all focusable elements
- ✓ Focus ring color: blue (#2563eb)
- ✓ Focus ring width: 2px
- ✓ High contrast, visible on all backgrounds

**Keyboard Operations:**

- ✓ Enter in text field saves and moves to next field
- ✓ Enter/Space on section header toggles expand/collapse
- ✓ Arrow keys in dropdown navigate options
- ✓ Enter selects dropdown option
- ✓ Escape closes dropdowns without changing value
- ✓ Escape closes panel when focus in panel

**No Keyboard Traps:**

- ✓ Can always Tab out of any field
- ✓ Can navigate entire panel with keyboard
- ✓ Can close panel with keyboard (Escape or Tab to × button + Enter)

**Pass Criteria:** Fully keyboard navigable, no traps, clear focus indicators

---

## Test 3.10: Performance

**Objective:** Verify properties panel performs well

**Test Case 10a: Open/Close Performance**

**Steps:**

1. Create workflow with 100 nodes
2. Rapidly select different nodes (clicking 20 nodes in 10 seconds)
3. Observe panel update speed
4. Monitor frame rate

**Expected Results:**

- ✓ Panel opens within 200ms of node selection
- ✓ Panel content renders within 100ms
- ✓ Switching nodes updates panel within 100ms
- ✓ Animations maintain 60fps
- ✓ No noticeable lag or stutter

---

**Test Case 10b: Form Field Performance**

**Steps:**

1. Select node with many properties
2. Type rapidly in label field (simulate fast typing)
3. Observe responsiveness

**Expected Results:**

- ✓ No input lag while typing
- ✓ Debounced updates prevent excessive re-renders
- ✓ Canvas updates smooth (not blocking UI thread)

---

**Test Case 10c: Memory Usage**

**Steps:**

1. Open/close panel 100 times
2. Select different nodes 100 times
3. Edit properties 50 times
4. Monitor browser memory

**Expected Results:**

- ✓ Memory usage stable (no continuous growth)
- ✓ No memory leaks
- ✓ Heap size reasonable (< 50MB increase)
- ✓ No detached DOM nodes accumulating

**Tools:** Chrome DevTools → Memory → Take heap snapshot

---

**Test Case 10d: Large Text Fields**

**Steps:**

1. Select node
2. Paste 10,000 characters into Description field
3. Observe panel behavior

**Expected Results:**

- ✓ Field handles large text without lag
- ✓ Scrolling within textarea smooth
- ✓ Save operation completes without blocking UI
- ✓ May show warning: "Description is very long"

**Pass Criteria:** Panel responsive, no lag, memory usage stable

---

## Test Summary

**Total Test Cases:** 10 major tests (3.1 - 3.10) with multiple sub-cases

**Estimated Testing Time:**

- Quick smoke test: 15 minutes (Tests 3.1, 3.3, 3.5)
- Full test suite: 2-3 hours

**Critical Path Tests:**

- 3.1 (Panel Open/Close)
- 3.2 (Node Properties Display)
- 3.3 (Node Property Editing)
- 3.4 (Edge Properties Display)
- 3.5 (Edge Property Editing)

**Pass Criteria:**

- Panel opens/closes smoothly with proper animations
- All node types display correct properties
- All edge properties display correctly
- Editing updates nodes/edges in real-time
- Multi-selection handled appropriately
- Fully keyboard accessible
- Performance acceptable (60fps animations, < 200ms updates)
- No memory leaks during extended use
