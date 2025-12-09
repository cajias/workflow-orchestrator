# Test Plan: Regression Tests

## Overview

Regression tests ensure that Phase 2 implementation hasn't broken any existing Phase 1 functionality.

---

## REG-1: Phase 1 Features Still Work

**Objective:** Verify all Phase 1 features function identically to before Phase 2

### REG-1.1: Basic Node Operations

**Test Case: Create Task Nodes**

**Steps:**

1. Click "Add Task" button in toolbar
2. Observe node creation

**Expected Results:**

- ✓ Node created at default position (center of viewport)
- ✓ Node has unique ID
- ✓ Node appears on canvas
- ✓ Default label: "Task"

---

**Test Case: Create Container Nodes**

**Steps:**

1. Click "Add Sequence Container" button
2. Click "Add Parallel Container" button
3. Verify both containers created

**Expected Results:**

- ✓ Sequence container created with default size (200x200)
- ✓ Parallel container created with default size (200x200)
- ✓ Both visible on canvas
- ✓ Correct icons/labels

---

**Test Case: Delete Nodes**

**Steps:**

1. Select a node
2. Press Delete key (or click delete button)
3. Confirm deletion

**Expected Results:**

- ✓ Node removed from canvas
- ✓ If node has edges, edges also deleted
- ✓ Deletion undoable with Cmd+Z

---

**Test Case: Copy/Paste Nodes**

**Steps:**

1. Select node
2. Press Cmd+C (copy)
3. Press Cmd+V (paste)
4. Observe duplicate

**Expected Results:**

- ✓ Duplicate node created
- ✓ New node offset from original (10-20px down-right)
- ✓ New node has unique ID
- ✓ Properties copied (label, color, etc.)

---

**Test Case: Move Nodes**

**Steps:**

1. Click and drag node to new position
2. Release mouse
3. Verify new position

**Expected Results:**

- ✓ Node follows cursor during drag
- ✓ Node snaps to grid (if grid snap enabled)
- ✓ Final position saved
- ✓ Move undoable

---

**Test Case: Undo/Redo Basic Operations**

**Steps:**

1. Create node (Operation A)
2. Move node (Operation B)
3. Delete node (Operation C)
4. Press Cmd+Z (undo delete)
5. Press Cmd+Z (undo move)
6. Press Cmd+Z (undo create)
7. Press Cmd+Shift+Z (redo create)
8. Press Cmd+Shift+Z (redo move)
9. Press Cmd+Shift+Z (redo delete)

**Expected Results:**

- ✓ Each undo reverts one operation correctly
- ✓ Each redo restores one operation correctly
- ✓ Undo/redo stack maintained properly
- ✓ Final state matches state before undo sequence

**Pass Criteria:** All Phase 1 node operations work as before Phase 2

---

### REG-1.2: Edge Operations

**Test Case: Create Edges**

**Steps:**

1. Create Node A and Node B
2. Drag from Node A's output port
3. Drop on Node B's input port
4. Observe edge creation

**Expected Results:**

- ✓ Edge created connecting A to B
- ✓ Edge has unique ID
- ✓ Edge renders as line from A to B
- ✓ Arrow points to B

---

**Test Case: Delete Edges**

**Steps:**

1. Select an edge (click on edge line)
2. Press Delete key
3. Verify deletion

**Expected Results:**

- ✓ Edge removed from canvas
- ✓ Nodes remain (only edge deleted)
- ✓ Deletion undoable

---

**Test Case: Reconnect Edges**

**Steps:**

1. Existing edge A → B
2. Click edge's target end (near B)
3. Drag to Node C's input port
4. Release

**Expected Results:**

- ✓ Edge now connects A → C
- ✓ Edge no longer connects to B
- ✓ Edge re-routes smoothly
- ✓ Change undoable

**Pass Criteria:** Edge operations work as in Phase 1

---

### REG-1.3: Canvas Operations

**Test Case: Pan Canvas**

**Steps:**

1. Click and drag on empty canvas area
2. Move cursor
3. Observe canvas movement

**Expected Results:**

- ✓ Canvas pans following cursor
- ✓ All nodes move together (viewport shift)
- ✓ Smooth panning (60fps)
- ✓ Mouse cursor changes to "grab" during pan

---

**Test Case: Zoom In/Out**

**Steps:**

1. Use Cmd + Scroll wheel to zoom
2. OR: Use zoom buttons in toolbar
3. Observe zoom behavior

**Expected Results:**

- ✓ Canvas zooms in/out around cursor position
- ✓ Zoom levels: 25%, 50%, 75%, 100%, 125%, 150%, 200%
- ✓ Nodes scale proportionally
- ✓ Edge routing updates correctly
- ✓ Text remains readable at all zoom levels

---

**Test Case: Fit to Screen**

**Steps:**

1. Create several nodes spread across large area
2. Zoom and pan to see only partial workflow
3. Click "Fit to Screen" button
4. Observe behavior

**Expected Results:**

- ✓ Canvas zooms/pans to show all nodes
- ✓ Workflow centered in viewport
- ✓ Appropriate zoom level chosen (all nodes visible)

---

**Test Case: Canvas Grid Rendering**

**Steps:**

1. Observe canvas background
2. Toggle grid on/off (if option available)
3. Verify grid rendering

**Expected Results:**

- ✓ Grid visible when enabled
- ✓ Grid lines light gray, not distracting
- ✓ Grid spacing consistent (default: 20px)
- ✓ Grid scrolls with canvas pan

**Pass Criteria:** All canvas operations function as in Phase 1

---

### REG-1.4: Toolbar Actions

**Test Case: All Toolbar Buttons Functional**

**Steps:**

1. Click each toolbar button
2. Verify expected action

**Buttons to Test:**

- ✓ Add Task → Creates task node
- ✓ Add Sequence Container → Creates sequence container
- ✓ Add Parallel Container → Creates parallel container
- ✓ Delete → Deletes selected element
- ✓ Copy → Copies selected element
- ✓ Paste → Pastes clipboard content
- ✓ Undo → Undoes last operation
- ✓ Redo → Redoes undone operation
- ✓ Zoom In → Increases zoom level
- ✓ Zoom Out → Decreases zoom level
- ✓ Fit to Screen → Fits workflow to viewport
- ✓ Save → Saves workflow
- ✓ Load → Loads saved workflow
- ✓ Export → Exports workflow (JSON/PNG/etc.)

**Expected Results:**

- ✓ All buttons clickable
- ✓ Disabled buttons grayed out (e.g., Redo when redo stack empty)
- ✓ Tooltips show on hover
- ✓ Keyboard shortcuts still work (Cmd+Z, Cmd+C, etc.)

---

**Test Case: Save Workflow**

**Steps:**

1. Create simple workflow
2. Click Save button
3. Enter workflow name
4. Confirm save

**Expected Results:**

- ✓ Save dialog appears
- ✓ Can enter workflow name
- ✓ Save completes successfully
- ✓ Confirmation message shown
- ✓ Workflow ID generated

---

**Test Case: Load Workflow**

**Steps:**

1. Click Load button
2. Select saved workflow from list
3. Confirm load

**Expected Results:**

- ✓ Load dialog shows list of saved workflows
- ✓ Selecting workflow loads it to canvas
- ✓ Current workflow replaced (or prompt to save if unsaved changes)
- ✓ Loaded workflow renders correctly

---

**Test Case: Export Workflow**

**Steps:**

1. Create workflow
2. Click Export button
3. Choose export format (JSON, PNG, SVG)
4. Confirm export

**Expected Results:**

- ✓ Export dialog appears
- ✓ Format options available
- ✓ Export downloads file
- ✓ File format correct
- ✓ File content accurate

**Pass Criteria:** All toolbar actions work as in Phase 1

---

## REG-2: Workflow Persistence

**Objective:** Ensure Phase 1 workflow saving/loading still works with Phase 2 code

**Test Case 2.1: Save/Load Phase 1 Workflows**

**Preconditions:**

- Existing workflows created in Phase 1 (before Phase 2 merge)

**Steps:**

1. Load a Phase 1 workflow (created before Phase 2)
2. Verify it loads correctly
3. Make minor edit (move a node)
4. Save workflow
5. Reload workflow
6. Verify changes persisted

**Expected Results:**

- ✓ Phase 1 workflows load without errors
- ✓ All nodes and edges appear correctly
- ✓ No missing data or broken references
- ✓ Can edit and re-save Phase 1 workflows
- ✓ Backward compatibility maintained

---

**Test Case 2.2: Phase 2 Data Doesn't Break Phase 1 Workflows**

**Steps:**

1. Create workflow using only Phase 1 features (no MCP tools, no auto-positioning)
2. Save workflow
3. Load workflow
4. Verify loads correctly

**Expected Results:**

- ✓ Phase 1-style workflow saves correctly
- ✓ Phase 1-style workflow loads correctly
- ✓ No Phase 2 data injected unnecessarily
- ✓ Workflow JSON clean (only Phase 1 fields)

---

**Test Case 2.3: Mixed Phase 1 and Phase 2 Workflows**

**Steps:**

1. Create workflow with mix:
   - Phase 1: Manual node creation and positioning
   - Phase 2: Some nodes from MCP tree, some auto-positioned in containers
2. Save workflow
3. Reload workflow
4. Verify both Phase 1 and Phase 2 elements load correctly

**Expected Results:**

- ✓ Mixed workflows save successfully
- ✓ Mixed workflows load successfully
- ✓ Phase 1 elements render as before
- ✓ Phase 2 elements render correctly
- ✓ No conflicts between old and new data structures

**Pass Criteria:** Workflow persistence works for Phase 1, Phase 2, and mixed workflows

---

## REG-3: Performance

**Objective:** Ensure Phase 2 code doesn't degrade performance of Phase 1 features

**Test Case 3.1: Large Workflow Rendering**

**Steps:**

1. Load workflow with 100+ nodes (Phase 1 workflow)
2. Measure initial render time
3. Pan around canvas
4. Zoom in/out
5. Select different nodes

**Expected Results:**

- ✓ Initial render completes in < 3 seconds (same as Phase 1)
- ✓ Panning smooth at 60fps
- ✓ Zooming smooth at 60fps
- ✓ Node selection responsive (< 100ms)

---

**Test Case 3.2: Edge Creation Performance**

**Steps:**

1. Workflow with 50 nodes
2. Create 20 new edges rapidly
3. Measure time to create each edge

**Expected Results:**

- ✓ Each edge creates in < 200ms
- ✓ No performance degradation over time
- ✓ Memory usage stable

---

**Test Case 3.3: Undo/Redo Stack Performance**

**Steps:**

1. Perform 100 operations
2. Undo all 100 operations (press Cmd+Z 100 times)
3. Redo all 100 operations
4. Measure performance

**Expected Results:**

- ✓ Each undo/redo completes in < 100ms
- ✓ No memory leaks
- ✓ Stack size reasonable (< 10MB for 100 operations)

**Pass Criteria:** Performance metrics match or exceed Phase 1 baseline

---

## REG-4: Browser Compatibility

**Objective:** Ensure Phase 2 code doesn't break browser compatibility

**Test Case 4.1: Cross-Browser Functionality**

**Browsers to Test:**

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

**Steps:**

1. Open workflow editor in each browser
2. Perform basic Phase 1 operations:
   - Create nodes
   - Create edges
   - Move nodes
   - Save workflow
3. Verify no regressions

**Expected Results:**

- ✓ All browsers work as in Phase 1
- ✓ No new browser-specific bugs introduced
- ✓ Consistent behavior across browsers

**Pass Criteria:** Browser compatibility maintained from Phase 1

---

## REG-5: Keyboard Shortcuts

**Objective:** Verify all Phase 1 keyboard shortcuts still work

**Shortcuts to Test:**

| Shortcut     | Action          | Works? |
| ------------ | --------------- | ------ |
| Cmd+Z        | Undo            | ✓      |
| Cmd+Shift+Z  | Redo            | ✓      |
| Cmd+C        | Copy            | ✓      |
| Cmd+V        | Paste           | ✓      |
| Cmd+X        | Cut             | ✓      |
| Delete       | Delete selected | ✓      |
| Cmd+A        | Select all      | ✓      |
| Cmd+S        | Save            | ✓      |
| Escape       | Deselect        | ✓      |
| Cmd +/-      | Zoom in/out     | ✓      |
| Space + Drag | Pan canvas      | ✓      |

**Pass Criteria:** All Phase 1 keyboard shortcuts functional

---

## REG-6: Error Handling

**Objective:** Verify error handling from Phase 1 still works

**Test Case 6.1: Invalid Edge Connection**

**Steps:**

1. Try to create edge from node output to same node's input (self-loop)
2. Try to create duplicate edge (A → B already exists, try creating another)

**Expected Results:**

- ✓ Self-loops prevented (or allowed if by design)
- ✓ Duplicate edges prevented (or allowed if by design)
- ✓ Error messages shown
- ✓ No crashes or undefined behavior

---

**Test Case 6.2: Delete Node With Edges**

**Steps:**

1. Create Node A with 3 outgoing edges and 2 incoming edges
2. Delete Node A
3. Verify behavior

**Expected Results:**

- ✓ Prompt: "Delete node and all connected edges?"
- ✓ If confirmed: Node and all 5 edges deleted
- ✓ If cancelled: No deletion
- ✓ No orphaned edges left

**Pass Criteria:** Error handling works as in Phase 1

---

## Test Summary

**Total Regression Test Suites:** 6 major areas

**Estimated Testing Time:**

- Quick regression check: 30 minutes
- Full regression suite: 2-3 hours

**Critical Regression Tests:**

- REG-1 (Phase 1 Features)
- REG-2 (Workflow Persistence)
- REG-3 (Performance)

**Pass Criteria:**

- No regressions in Phase 1 functionality
- All Phase 1 features work identically to before
- Performance maintained or improved
- Backward compatibility with Phase 1 workflows
- No new bugs introduced in existing code paths
