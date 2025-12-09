# Test Plan: Integration Tests

## Overview

Integration tests verify that Phase 2 features work together seamlessly and integrate properly with existing Phase 1 functionality.

---

## INT-1: End-to-End Workflow Creation

**Objective:** Create complete workflow using all Phase 2 features together

**Scenario:** User creates a data processing workflow from scratch using MCP tools, containers, and properties editing.

**Steps:**

1. **Open workflow editor**
   - Navigate to workflow editor page
   - Verify blank canvas loads

2. **Add MCP tools from tree view**
   - Expand "Data Processing Server" in MCP tree
   - Drag "FetchData" tool to canvas (position: 100, 100)
   - Drag "TransformData" tool to canvas (position: 300, 100)
   - Drag "StoreData" tool to canvas (position: 500, 100)

3. **Create sequence container**
   - Use toolbar to create sequence container (position: 100, 300, size: 600x400)
   - Verify container appears on canvas

4. **Drag tools into container**
   - Drag "FetchData" node into sequence container
   - Observe auto-positioning (should position at top)
   - Drag "TransformData" into container
   - Observe positioning below "FetchData" with 150px gap
   - Drag "StoreData" into container
   - Observe positioning below "TransformData"

5. **Edit node properties**
   - Select "FetchData" node
   - Properties panel should open automatically
   - Change label to "Fetch User Data"
   - Add description: "Retrieves user data from API endpoint"
   - Change background color to light blue
   - Verify changes reflected on canvas

6. **Connect nodes with edges**
   - Drag from "Fetch User Data" output port to "TransformData" input port
   - Drag from "TransformData" output port to "StoreData" input port

7. **Edit edge properties**
   - Select first edge (FetchData → TransformData)
   - Change edge type to "success"
   - Add label "Valid Data"
   - Toggle animation ON
   - Verify edge updates visually

8. **Search and add error handler**
   - Type "error" in MCP tree search
   - Find "ErrorHandler" tool
   - Drag to canvas outside container
   - Connect error edge from "FetchData" to "ErrorHandler"
   - Change edge type to "error"

9. **Save workflow**
   - Click Save button in toolbar
   - Enter workflow name: "User Data Processing"
   - Verify save confirmation

**Expected Results:**

**All Features Work Together:**

- ✓ MCP tree drag-and-drop functional
- ✓ Container auto-positioning works correctly
- ✓ Properties panel updates reflect on canvas immediately
- ✓ No conflicts between drag-drop and properties editing
- ✓ Edge creation and editing works
- ✓ Search in MCP tree doesn't interfere with workflow
- ✓ Canvas state consistent throughout

**Final Workflow State:**

- ✓ 4 nodes total: 3 in container, 1 outside
- ✓ 3 edges: 2 success edges, 1 error edge
- ✓ Sequence container properly sized (height adjusted for 3 children)
- ✓ All property changes saved (labels, colors, edge types)
- ✓ Workflow saves with all modifications

**Visual Verification:**

- ✓ Container shows 3 vertically aligned nodes
- ✓ Nodes have 150px gaps between them
- ✓ "Fetch User Data" has light blue background
- ✓ Success edges are green, error edge is red
- ✓ "Valid Data" label appears on edge
- ✓ Animated edge shows moving dots

**Performance:**

- ✓ All operations responsive (< 200ms)
- ✓ No lag during any step
- ✓ Smooth animations throughout

**Pass Criteria:** Complete workflow created successfully using all Phase 2 features with no errors or conflicts

---

## INT-2: Container Reordering With Properties Panel Open

**Objective:** Verify drag-drop reordering works correctly while properties panel is open

**Preconditions:**

- Sequence container with 3 nodes (Node A, Node B, Node C)

**Steps:**

1. **Select middle node**
   - Click Node B (second node in container)
   - Verify properties panel opens
   - Panel shows Node B properties

2. **Edit property while panel open**
   - Change Node B label to "Processing Step"
   - Observe label update on canvas
   - Keep panel open (don't close)

3. **Drag node to new position**
   - Click and hold on Node B
   - Drag upward to position before Node A
   - Observe drop indicator between nodes
   - Release to drop

4. **Verify panel behavior**
   - Panel should remain open
   - Panel should still show Node B ("Processing Step") properties
   - Position X, Y values in panel update to new coordinates

5. **Edit property after move**
   - Change background color to yellow
   - Verify Node B (now at top position) turns yellow

6. **Verify final state**
   - Node order: "Processing Step" (B), Node A, Node C
   - All positioned correctly with 150px gaps
   - Container resized appropriately
   - Panel still showing Node B properties

**Expected Results:**

**Panel Behavior:**

- ✓ Panel remains open during drag operation
- ✓ Panel content doesn't flicker or reload
- ✓ Position values update after drop
- ✓ Can continue editing after move without re-selecting

**Drag-Drop Behavior:**

- ✓ Drag works normally even with panel open
- ✓ Drop indicator visible and accurate
- ✓ Node repositioned correctly
- ✓ Other nodes shift to accommodate

**State Consistency:**

- ✓ No race conditions between panel updates and position updates
- ✓ All property edits apply to correct node (Node B)
- ✓ Node identity maintained through move
- ✓ ParentId remains correct

**Visual:**

- ✓ No layout shift when dragging
- ✓ Panel doesn't interfere with drop indicator
- ✓ Smooth animations for reposition

**Pass Criteria:** Drag-drop and properties panel work together without conflicts, state remains consistent

---

## INT-3: Multi-Container Nested Workflows

**Objective:** Test complex workflows with nested containers and properties editing

**Scenario:** Create parallel workflow with nested sequence containers

**Steps:**

1. **Create parallel container**
   - Add parallel container to canvas (600x400)
   - Label it "Parallel Processing" via properties panel

2. **Add sequence containers inside**
   - Create Sequence Container A
   - Drag Container A into parallel container
   - Observe auto-positioning (left side, vertically centered)
   - Create Sequence Container B
   - Drag Container B into parallel container
   - Observe auto-positioning (right of Container A, 150px gap)

3. **Add tasks to nested containers**
   - Expand MCP tree, find "Task1", "Task2", "Task3"
   - Drag Task1 and Task2 into Container A
   - Verify vertical auto-positioning within Container A
   - Drag Task3 into Container B
   - Verify positioning within Container B

4. **Verify cascading resize**
   - Container A should resize to fit Task1 and Task2
   - Parallel container should resize to fit Container A and Container B
   - All sizing automatic

5. **Edit properties at different levels**
   - Select Task1 (deepest level)
   - Edit label to "Data Ingestion"
   - Select Container A (middle level)
   - Edit label to "Input Processing"
   - Select Parallel Container (top level)
   - Edit label to "Multi-Path Processing"

6. **Verify parent relationships**
   - Select Task1
   - Properties should show parentId = Container A's ID
   - Select Container A
   - Properties should show parentId = Parallel Container's ID

**Expected Results:**

**Nesting Hierarchy:**

- ✓ Parallel Container (top)
  - ✓ Container A (left, sequence)
    - ✓ Task1 (top)
    - ✓ Task2 (bottom)
  - ✓ Container B (right, sequence)
    - ✓ Task3 (only child)

**Auto-Positioning:**

- ✓ Container A and B positioned horizontally in parallel container
- ✓ Task1 and Task2 positioned vertically in Container A
- ✓ Task3 positioned correctly in Container B
- ✓ All spacing correct (150px gaps)

**Cascading Resize:**

- ✓ Container A height = Task1.height + Task2.height + gap + padding
- ✓ Parallel container width >= Container A.width + Container B.width + gap + padding
- ✓ Parallel container height >= max(Container A.height, Container B.height) + padding
- ✓ All resizing automatic

**Properties Editing:**

- ✓ Can edit properties at any nesting level
- ✓ Changes apply to correct element
- ✓ Parent-child relationships displayed correctly
- ✓ No confusion between similarly named containers

**Visual Hierarchy:**

- ✓ Clear visual distinction between nesting levels
- ✓ Borders or shading differentiate containers
- ✓ Selection highlighting doesn't obscure nested elements

**Pass Criteria:** Complex nested structures work correctly, all auto-positioning and resizing functions properly

---

## INT-4: Search, Drag, and Immediate Edit

**Objective:** Test rapid workflow: search tool → drag to canvas → edit properties immediately

**Steps:**

1. **Search for tool**
   - Type "fetch" in MCP tree search box
   - Verify "WebFetch" tool appears in filtered results

2. **Drag tool to canvas**
   - Drag "WebFetch" from search results to canvas (position: 200, 200)
   - Release to drop

3. **Auto-selection verification**
   - Verify node automatically selected after drop
   - Verify properties panel opens automatically

4. **Immediate editing**
   - Without clicking anything else, start typing in label field
   - Change label to "API Fetch Operation"
   - Tab to description field
   - Enter description: "Fetches data from REST API"
   - Press Enter

5. **Clear search and verify**
   - Clear search in MCP tree (click × or delete text)
   - Verify all MCP servers return to view
   - Verify created "API Fetch Operation" node still exists on canvas
   - Verify properties still showing

6. **Add second tool via search**
   - Search "transform"
   - Drag "DataTransform" to canvas
   - Immediately edit its label
   - Verify switching works smoothly

**Expected Results:**

**Search Integration:**

- ✓ Search filters MCP tree correctly
- ✓ Can drag from filtered results
- ✓ Search state doesn't affect created nodes

**Auto-Selection:**

- ✓ Node selected immediately after drop
- ✓ No need to click node again to edit
- ✓ Selection highlight visible

**Properties Panel:**

- ✓ Panel opens automatically on drop
- ✓ Opens within 100ms of drop
- ✓ Cursor auto-focuses in label field (optional, UX enhancement)
- ✓ Can start typing immediately

**Immediate Editing:**

- ✓ No delay before editing works
- ✓ No need to click into field
- ✓ All edits apply correctly
- ✓ Changes reflected on canvas

**State Management:**

- ✓ Search state independent of canvas state
- ✓ Clearing search doesn't affect created nodes
- ✓ Created nodes persist regardless of search
- ✓ Can search, create, edit multiple nodes in sequence

**Workflow Efficiency:**

- ✓ Entire flow (search → drag → edit) takes < 5 seconds
- ✓ No unnecessary clicks or steps
- ✓ Smooth user experience

**Pass Criteria:** Rapid workflow functions smoothly, auto-selection and immediate editing work perfectly

---

## INT-5: Undo/Redo Across Features

**Objective:** Verify undo/redo works correctly across all Phase 2 features

**Steps:**

1. **Perform series of operations:**
   - Create Task Node A (Operation 1)
   - Edit Node A label to "First Task" (Operation 2)
   - Create Sequence Container (Operation 3)
   - Drag Node A into container (Operation 4)
   - Create Task Node B (Operation 5)
   - Drag Node B into container (Operation 6)
   - Edit Node B background color to blue (Operation 7)
   - Connect Node A to Node B with edge (Operation 8)
   - Edit edge label to "Next" (Operation 9)

2. **Test Undo (Cmd+Z):**
   - Press Cmd+Z (undo edge label edit)
   - Verify edge label removed
   - Press Cmd+Z (undo edge creation)
   - Verify edge deleted
   - Press Cmd+Z (undo Node B color change)
   - Verify Node B back to default color
   - Press Cmd+Z (undo drag Node B into container)
   - Verify Node B outside container
   - Continue pressing Cmd+Z through all operations

3. **Test Redo (Cmd+Shift+Z):**
   - After undoing all operations
   - Press Cmd+Shift+Z repeatedly
   - Verify all operations redo in correct order

4. **Verify Final State:**
   - After redoing all: should match state at end of Step 1
   - Node A and B in container
   - Node A labeled "First Task"
   - Node B with blue background
   - Edge connecting them with label "Next"

**Expected Results:**

**Undo Functionality:**

- ✓ All operation types undoable:
  - Node creation
  - Node deletion
  - Property edits (label, color, position)
  - Drag into container (parent assignment)
  - Edge creation
  - Edge property edits
- ✓ Undo stack maintains correct order
- ✓ Each undo reverts exactly one operation
- ✓ Canvas updates immediately after undo

**Redo Functionality:**

- ✓ All undone operations redoable
- ✓ Redo stack cleared if new operation after undo
- ✓ Redo restores exact previous state

**Cross-Feature:**

- ✓ Undo works for operations across different features:
  - MCP tree drag-drop → undoable
  - Container auto-positioning → undoable
  - Properties panel edits → undoable
- ✓ No conflicts between feature undo handlers

**Properties Panel Integration:**

- ✓ Undoing property edit updates panel if still open
- ✓ Panel shows correct values after undo
- ✓ No stale data in panel

**State Consistency:**

- ✓ After undo/redo cycle, state identical to original
- ✓ No orphaned nodes or edges
- ✓ All relationships maintained correctly

**Pass Criteria:** Undo/redo works across all features, state consistency maintained

---

## INT-6: Workflow Load and Persistence

**Objective:** Verify Phase 2 changes persist correctly when saving and loading workflows

**Steps:**

1. **Create workflow with Phase 2 features:**
   - Add MCP tool nodes (2 nodes)
   - Create sequence container
   - Drag nodes into container (auto-positioned)
   - Edit node properties (labels, colors, positions)
   - Create edges
   - Edit edge properties (types, labels, animations)

2. **Save workflow:**
   - Click Save button
   - Name: "Phase 2 Test Workflow"
   - Verify save confirmation

3. **Close editor:**
   - Navigate away from editor page or refresh browser

4. **Reload workflow:**
   - Return to editor
   - Open "Phase 2 Test Workflow"
   - Wait for workflow to load

5. **Verify all Phase 2 data persisted:**
   - Node positions exactly as saved
   - Nodes still inside container (parentId preserved)
   - Container size correct for children
   - All property edits preserved:
     - Node labels
     - Node colors
     - Node descriptions
   - Edge properties preserved:
     - Edge types
     - Edge labels
     - Edge animations
   - MCP tool references intact

6. **Verify functionality after load:**
   - Select node → properties panel opens with correct values
   - Drag node → auto-positioning still works
   - Edit properties → changes apply correctly
   - All Phase 2 features functional

**Expected Results:**

**Data Persistence:**

- ✓ Workflow saves successfully
- ✓ All node data persisted to backend/storage
- ✓ All edge data persisted
- ✓ Container hierarchies persisted
- ✓ MCP tool references persisted

**Load Accuracy:**

- ✓ Workflow loads within 2 seconds
- ✓ Layout identical to saved state
- ✓ All nodes in correct positions
- ✓ Container sizes correct
- ✓ All visual styling restored

**Property Restoration:**

- ✓ Node properties match saved values
- ✓ Edge properties match saved values
- ✓ Custom colors restored
- ✓ Descriptions preserved

**Functionality Post-Load:**

- ✓ All Phase 2 features work after load
- ✓ Can continue editing workflow
- ✓ Auto-positioning still functional
- ✓ Properties panel works correctly

**Edge Cases:**

- ✓ Workflow with many nodes (50+) loads correctly
- ✓ Deeply nested containers restore properly
- ✓ Complex edge routing preserved

**Pass Criteria:** Workflows save and load correctly with all Phase 2 data intact, full functionality after load

---

## Test Summary

**Total Integration Tests:** 6 comprehensive scenarios

**Estimated Testing Time:**

- Quick integration check: 30 minutes (INT-1, INT-4)
- Full integration suite: 2-3 hours

**Critical Tests:**

- INT-1 (End-to-End Workflow Creation)
- INT-2 (Container Reordering With Properties Panel)
- INT-6 (Workflow Load and Persistence)

**Pass Criteria:**

- All features work together seamlessly
- No conflicts between features
- State consistency maintained across operations
- Undo/redo works across all features
- Workflows persist correctly
- No regressions in Phase 1 functionality
