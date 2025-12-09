# Test Plan: Container Drag-Drop Auto-Positioning

## Feature Overview

The Container Drag-Drop system automatically positions nodes when they are dragged into sequence or parallel containers. It provides visual feedback during drag, calculates insertion points, and maintains proper spacing between child nodes.

**Key Behaviors:**

- **Sequence Containers:** Nodes arranged vertically with 150px gaps
- **Parallel Containers:** Nodes arranged horizontally with 150px gaps
- **Auto-positioning:** Nodes automatically placed when dropped
- **Container resizing:** Containers grow/shrink based on children
- **Insertion logic:** Nodes can be inserted between existing children

---

## Test 2.1: Basic Container Dropping

**Objective:** Verify dragging node over container shows drop indicator and drops correctly

**Preconditions:**

- Empty workflow canvas
- Ability to create nodes and containers

**Steps:**

1. Create a "Sequence Container" node on canvas (position: 100, 100)
2. Create a "Task" node on canvas (position: 400, 100)
3. Click and hold the task node
4. Drag the task node over the sequence container
5. Observe visual feedback while hovering
6. Release mouse button to drop

**Expected Results:**

**During Drag:**

- ✓ Drop zone indicator appears when cursor enters container bounds
- ✓ Indicator shows where node will be positioned (visual preview)
- ✓ Container border may highlight (e.g., blue glow or dashed outline)
- ✓ Cursor changes to indicate valid drop zone
- ✓ Indicator updates position as cursor moves within container

**After Drop:**

- ✓ Task node moves inside container
- ✓ Node positioned at container center (for first child)
- ✓ Node's `parentId` property set to container ID
- ✓ Container resizes to fit new child node
- ✓ Drop indicator disappears
- ✓ No visual glitches or flickering

**Visual Indicator Specifications:**

- Color: Blue/green for valid drop zone
- Style: Dashed line or highlight box
- Position: Shows where node will be inserted
- Updates in real-time as cursor moves

**Pass Criteria:** Drop indicator clear, drop operation smooth and correct

---

## Test 2.2: Sequence Container Positioning

**Objective:** Verify nodes auto-position vertically in sequence containers

**Preconditions:**

- Empty sequence container on canvas

**Steps:**

1. Create a sequence container at position (200, 200), size 400x600
2. Drag first task node ("Task A") into container
3. Note Task A's position
4. Drag second task node ("Task B") into container
5. Note Task B's position
6. Drag third task node ("Task C") into container
7. Note Task C's position
8. Measure positions and spacing

**Expected Results:**

**Task A (First Node):**

- ✓ Positioned at top of container
- ✓ X position: Centered horizontally in container
  - `node.x = container.x + (container.width / 2) - (node.width / 2)`
  - Example: 200 + (400/2) - (100/2) = 350
- ✓ Y position: 50px padding from top
  - `node.y = container.y + 50`
  - Example: 200 + 50 = 250
- ✓ `parentId` set to container ID

**Task B (Second Node):**

- ✓ Positioned below Task A
- ✓ X position: Centered horizontally (same as Task A)
- ✓ Y position: Task A's bottom + 150px gap
  - `node.y = taskA.y + taskA.height + 150`
  - Example: 250 + 100 + 150 = 500
- ✓ `parentId` set to container ID

**Task C (Third Node):**

- ✓ Positioned below Task B
- ✓ X position: Centered horizontally (same as Task A & B)
- ✓ Y position: Task B's bottom + 150px gap
  - `node.y = taskB.y + taskB.height + 150`
  - Example: 500 + 100 + 150 = 750
- ✓ `parentId` set to container ID

**Container Resizing:**

- ✓ Container height increases to accommodate all nodes
- ✓ Container height calculation:
  - `height = (sum of children heights) + (gaps * (n-1)) + (padding * 2)`
  - Example: (300) + (150 _2) + (50_ 2) = 700px
- ✓ Container width remains unchanged (or adjusts to widest child)

**Spacing Verification:**

- ✓ Vertical gap between nodes exactly 150px
- ✓ Top padding: 50px
- ✓ Bottom padding: 50px
- ✓ Left/right padding: 50px
- ✓ All nodes horizontally centered

**Pass Criteria:** All nodes positioned correctly with exact spacing, container resizes appropriately

---

## Test 2.3: Parallel Container Positioning

**Objective:** Verify nodes auto-position horizontally in parallel containers

**Preconditions:**

- Empty parallel container on canvas

**Steps:**

1. Create a parallel container at position (200, 200), size 600x400
2. Drag first task node ("Task A") into container
3. Note Task A's position
4. Drag second task node ("Task B") into container
5. Note Task B's position
6. Drag third task node ("Task C") into container
7. Note Task C's position
8. Measure positions and spacing

**Expected Results:**

**Task A (First Node):**

- ✓ Positioned at left of container
- ✓ X position: 50px padding from left edge
  - `node.x = container.x + 50`
  - Example: 200 + 50 = 250
- ✓ Y position: Centered vertically in container
  - `node.y = container.y + (container.height / 2) - (node.height / 2)`
  - Example: 200 + (400/2) - (100/2) = 350
- ✓ `parentId` set to container ID

**Task B (Second Node):**

- ✓ Positioned to right of Task A
- ✓ X position: Task A's right edge + 150px gap
  - `node.x = taskA.x + taskA.width + 150`
  - Example: 250 + 100 + 150 = 500
- ✓ Y position: Centered vertically (same as Task A)
- ✓ `parentId` set to container ID

**Task C (Third Node):**

- ✓ Positioned to right of Task B
- ✓ X position: Task B's right edge + 150px gap
  - `node.x = taskB.x + taskB.width + 150`
  - Example: 500 + 100 + 150 = 750
- ✓ Y position: Centered vertically (same as Task A & B)
- ✓ `parentId` set to container ID

**Container Resizing:**

- ✓ Container width increases to accommodate all nodes
- ✓ Container width calculation:
  - `width = (sum of children widths) + (gaps * (n-1)) + (padding * 2)`
  - Example: (300) + (150 _2) + (50_ 2) = 700px
- ✓ Container height remains unchanged (or adjusts to tallest child)

**Spacing Verification:**

- ✓ Horizontal gap between nodes exactly 150px
- ✓ Left padding: 50px
- ✓ Right padding: 50px
- ✓ Top/bottom padding: 50px
- ✓ All nodes vertically centered

**Pass Criteria:** All nodes positioned correctly with exact spacing, container resizes appropriately

---

## Test 2.4: Insertion Index Logic

**Objective:** Verify dropping between existing nodes inserts at correct position

**Preconditions:**

- Sequence container with 3 nodes already inside:
  - Node A at index 0 (y: 250)
  - Node B at index 1 (y: 500)
  - Node C at index 2 (y: 750)

**Test Case 4a: Insert Between First and Second**

**Steps:**

1. Create a new task node outside container ("New Node")
2. Drag new node over container
3. Position cursor between Node A and Node B (y: ~375)
4. Observe drop indicator
5. Release to drop

**Expected Results:**

- ✓ Drop indicator appears as horizontal line between A and B
- ✓ New node inserted at index 1
- ✓ Final order: Node A (index 0), New Node (index 1), Node B (index 2), Node C (index 3)
- ✓ All nodes repositioned:
  - Node A: y = 250 (unchanged)
  - New Node: y = 400 (250 + 100 + 150)
  - Node B: y = 650 (400 + 100 + 150)
  - Node C: y = 900 (650 + 100 + 150)
- ✓ Container height increased by node height + gap (250px)

---

**Test Case 4b: Insert Before First**

**Steps:**

1. Drag new node to top of container (y < Node A's center)
2. Observe drop indicator
3. Release to drop

**Expected Results:**

- ✓ Drop indicator appears above Node A
- ✓ New node inserted at index 0
- ✓ Final order: New Node (index 0), Node A (index 1), Node B (index 2), Node C (index 3)
- ✓ All nodes shifted down
- ✓ New Node at y = 250
- ✓ Node A at y = 400
- ✓ Node B at y = 650
- ✓ Node C at y = 900

---

**Test Case 4c: Insert After Last**

**Steps:**

1. Drag new node to bottom of container (y > Node C's center)
2. Observe drop indicator
3. Release to drop

**Expected Results:**

- ✓ Drop indicator appears below Node C
- ✓ New node inserted at index 3 (end)
- ✓ Final order: Node A, Node B, Node C, New Node
- ✓ Previous nodes unchanged
- ✓ New Node at y = 1000 (750 + 100 + 150)

---

**Test Case 4d: Insertion in Parallel Container**

**Preconditions:**

- Parallel container with 3 nodes (A, B, C arranged horizontally)

**Steps:**

1. Drag new node between Node A and Node B (x position)
2. Observe drop indicator
3. Release to drop

**Expected Results:**

- ✓ Drop indicator appears as vertical line between A and B
- ✓ New node inserted at index 1
- ✓ All nodes repositioned horizontally with correct spacing
- ✓ Container width increased

---

**Edge Cases:**

**Test Case 4e: Insert Into Empty Container**

- Expected: Node positioned at container center (index 0)

**Test Case 4f: Insert Into Container With One Node**

- Expected: Drop indicator shows above or below existing node based on cursor position

**Test Case 4g: Rapid Insertion**

- Drag 5 nodes into container rapidly
- Expected: All inserted in order, no position conflicts

**Pass Criteria:** Insertion logic correctly calculates index, all nodes reposition smoothly

---

## Test 2.5: Container Resizing

**Objective:** Verify containers automatically resize when children change

**Test Case 5a: Adding Children**

**Steps:**

1. Create empty sequence container (observe initial size: 200x200)
2. Drag one node into container
3. Measure container size
4. Drag second node into container
5. Measure container size
6. Drag third node into container
7. Measure container size

**Expected Results:**

**After First Node:**

- ✓ Container height: node.height + (padding \* 2) = 100 + 100 = 200px
- ✓ Container width: node.width + (padding \* 2) = 100 + 100 = 200px (or minimum 200px)

**After Second Node:**

- ✓ Container height: (100 \* 2) + 150 + 100 = 450px
- ✓ Container width: unchanged (or expands if node wider)

**After Third Node:**

- ✓ Container height: (100 _3) + (150_ 2) + 100 = 700px
- ✓ Container width: unchanged (or expands if node wider)

---

**Test Case 5b: Removing Children**

**Steps:**

1. Start with container containing 3 nodes (height: 700px)
2. Delete one node (select and press Delete key)
3. Measure container size
4. Delete another node
5. Measure container size
6. Delete last node
7. Measure container size

**Expected Results:**

**After Deleting First Node:**

- ✓ Container height decreases by (node.height + gap) = 250px
- ✓ New height: 450px
- ✓ Remaining nodes reposition to fill gap

**After Deleting Second Node:**

- ✓ Container height: 200px (one node + padding)

**After Deleting Last Node:**

- ✓ Container returns to minimum size: 200x200px
- ✓ Empty state maintained

---

**Test Case 5c: Moving Nodes Out of Container**

**Steps:**

1. Container with 3 nodes
2. Drag middle node out of container onto canvas
3. Observe container resize
4. Observe remaining nodes reposition

**Expected Results:**

- ✓ Node's `parentId` cleared (set to null)
- ✓ Container shrinks by (node.height + gap)
- ✓ Remaining nodes reposition to remove gap
- ✓ Moved node independent on canvas

---

**Test Case 5d: Varying Node Sizes**

**Setup:**

- Small node: 80x60
- Medium node: 100x100
- Large node: 150x120

**Steps:**

1. Add all three nodes to sequence container
2. Measure container dimensions

**Expected Results:**

- ✓ Container width: width of widest node + (padding \* 2) = 150 + 100 = 250px
- ✓ Container height: sum of all heights + gaps + padding
  - (60 + 100 + 120) + (150 \* 2) + 100 = 680px

---

**Test Case 5e: Minimum Size Constraint**

**Steps:**

1. Create empty container
2. Measure size
3. Add very small node (50x50)
4. Measure size

**Expected Results:**

- ✓ Empty container: 200x200px (minimum)
- ✓ With small node: Still maintains minimum if calculated size < 200
- ✓ Never shrinks below 200x200px

---

**Test Case 5f: Maximum Size Behavior**

**Steps:**

1. Add 20 nodes to sequence container
2. Measure container height

**Expected Results:**

- ✓ Container height: (100 _20) + (150_ 19) + 100 = 5050px
- ✓ Canvas scrollable to accommodate large container
- ✓ Performance remains acceptable
- ✓ No overflow clipping issues

**Pass Criteria:** Container resizes correctly for all add/remove scenarios, respects min/max constraints

---

## Test 2.6: Nested Container Handling

**Objective:** Verify containers can be nested and auto-positioning works correctly

**Test Case 6a: Container Inside Container**

**Steps:**

1. Create sequence container "Container A" (400x600)
2. Create parallel container "Container B" (300x200)
3. Drag Container B into Container A
4. Observe positioning
5. Add task nodes into Container B
6. Observe cascading resize

**Expected Results:**

**Container B Inside Container A:**

- ✓ Container B treated as a child node
- ✓ Container B positioned using same logic as task nodes
- ✓ Container B's `parentId` set to Container A's ID
- ✓ Container A resizes to fit Container B

**Adding Nodes to Container B:**

- ✓ Nodes position inside Container B (horizontal for parallel)
- ✓ Container B resizes to fit new nodes
- ✓ Container A automatically resizes to accommodate Container B's new size
- ✓ Cascading resize propagates up hierarchy

**Visual Hierarchy:**

- ✓ Nested container has distinct styling (e.g., different border color)
- ✓ Clear visual indication of parent-child relationship
- ✓ No z-index issues (nested container above parent background)

---

**Test Case 6b: Multiple Levels of Nesting**

**Setup:**

- Container A (sequence)
  - Container B (parallel)
    - Container C (sequence)
      - Task nodes

**Steps:**

1. Create 3-level nested structure
2. Add task nodes to deepest container (C)
3. Verify positioning at all levels

**Expected Results:**

- ✓ All levels maintain correct auto-positioning
- ✓ Resizing cascades from Container C → B → A
- ✓ All `parentId` relationships correct
- ✓ No position calculation errors
- ✓ Performance acceptable (no lag)

---

**Test Case 6c: Preventing Circular Nesting**

**Steps:**

1. Create Container A
2. Create Container B
3. Put Container B inside Container A
4. Attempt to drag Container A into Container B

**Expected Results:**

- ✓ Drag rejected (invalid drop indicator)
- ✓ Error message: "Cannot nest container inside its own child"
- ✓ Container A remains outside Container B
- ✓ No infinite loop or crash

---

**Test Case 6d: Moving Nested Structure**

**Steps:**

1. Create Container A with Container B inside (which has 3 task nodes)
2. Drag Container A to new position on canvas
3. Verify all children move with parent

**Expected Results:**

- ✓ Container A moves to new position
- ✓ Container B maintains relative position inside A
- ✓ All task nodes maintain relative positions inside B
- ✓ No orphaned nodes or broken relationships

**Pass Criteria:** Nesting works correctly, circular nesting prevented, cascading resize functional

---

## Test 2.7: Drag Cancellation

**Objective:** Verify user can cancel drag operation without making changes

**Test Case 7a: Cancel With Escape Key**

**Steps:**

1. Create container with 2 nodes (A, B)
2. Start dragging Node A
3. Hover over container (drop indicator appears)
4. Press Escape key
5. Observe behavior

**Expected Results:**

- ✓ Drag operation cancelled immediately
- ✓ Node A returns to original position
- ✓ Drop indicator disappears
- ✓ No changes to container or node positions
- ✓ Canvas state identical to before drag

---

**Test Case 7b: Cancel By Dragging Outside Canvas**

**Steps:**

1. Start dragging node over container
2. Move cursor outside canvas bounds
3. Release mouse button

**Expected Results:**

- ✓ Drag cancelled
- ✓ Node returns to original position
- ✓ No drop occurs
- ✓ Drop indicator disappears when cursor exits canvas

---

**Test Case 7c: Cancel By Right-Click During Drag**

**Steps:**

1. Start dragging node
2. Right-click mouse button during drag
3. Observe behavior

**Expected Results:**

- ✓ Drag cancelled
- ✓ Node returns to original position
- ✓ Context menu may appear (browser default)
- ✓ No node position changes

---

**Test Case 7d: Invalid Drop Zone**

**Steps:**

1. Create sequence container
2. Drag incompatible element over it (e.g., edge connector)
3. Observe indicator
4. Release

**Expected Results:**

- ✓ No drop indicator shown (or red "invalid" indicator)
- ✓ Cursor shows "not allowed" symbol (🚫)
- ✓ Drop has no effect
- ✓ Element returns to original position

**Pass Criteria:** All cancellation methods work, no unwanted state changes

---

## Test 2.8: Multi-Node Scenarios

**Objective:** Test reordering and complex manipulation of existing nodes

**Test Case 8a: Reorder Node to Beginning**

**Setup:**

- Sequence container with nodes in order: A, B, C, D

**Steps:**

1. Drag Node C (currently at index 2)
2. Drop before Node A (at top of container)
3. Verify new order

**Expected Results:**

- ✓ Final order: C, A, B, D
- ✓ All nodes repositioned correctly
- ✓ Spacing maintained (150px gaps)
- ✓ Container height unchanged (same number of nodes)

---

**Test Case 8b: Reorder Node to End**

**Setup:**

- Sequence container with nodes: A, B, C, D

**Steps:**

1. Drag Node A (currently at index 0)
2. Drop after Node D (at bottom of container)
3. Verify new order

**Expected Results:**

- ✓ Final order: B, C, D, A
- ✓ All nodes repositioned
- ✓ Node A moved to y position after D

---

**Test Case 8c: Swap Adjacent Nodes**

**Setup:**

- Container with nodes: A, B, C

**Steps:**

1. Drag Node B
2. Drop before Node A (move up one position)
3. Verify order
4. Drag Node B again
5. Drop after Node C (move down two positions)

**Expected Results:**

- ✓ After first move: B, A, C
- ✓ After second move: A, C, B
- ✓ Smooth animations during transitions
- ✓ No flickering or position jumps

---

**Test Case 8d: Rapid Reordering**

**Steps:**

1. Container with 5 nodes (A, B, C, D, E)
2. Quickly drag and reorder multiple nodes:
   - Move E to position 0
   - Move A to position 4
   - Move C to position 1
3. Verify final positions and stability

**Expected Results:**

- ✓ All operations complete successfully
- ✓ Final order: E, C, B, D, A
- ✓ No race conditions
- ✓ No duplicate nodes or missing nodes
- ✓ All positions calculated correctly

**Pass Criteria:** Reordering works for all scenarios, no position conflicts

---

## Test 2.9: Container Edge Cases

**Objective:** Test boundary conditions and unusual scenarios

**Test Case 9a: Empty Container Operations**

**Steps:**

1. Create completely empty sequence container
2. Drag first node into it
3. Verify positioning

**Expected Results:**

- ✓ Node positioned at container center
- ✓ Position calculated correctly for index 0
- ✓ Container resizes from minimum (200x200) to fit node

---

**Test Case 9b: Single-Node Container**

**Steps:**

1. Container with one node
2. Drag second node into container
3. Verify both nodes positioned correctly

**Expected Results:**

- ✓ First node remains at top (index 0)
- ✓ Second node positioned below with 150px gap
- ✓ Container height increases

---

**Test Case 9c: Very Large Number of Nodes**

**Steps:**

1. Add 50 nodes to single sequence container
2. Measure performance
3. Scroll through container
4. Reorder a node in middle

**Expected Results:**

- ✓ All 50 nodes positioned correctly
- ✓ Container height: ~7650px
- ✓ Scrolling smooth (60fps)
- ✓ Reordering still functional
- ✓ No memory leaks or performance degradation
- ✓ Canvas remains responsive

---

**Test Case 9d: Nodes With Different Sizes**

**Steps:**

1. Create parallel container
2. Add small node (60x40)
3. Add medium node (100x100)
4. Add large node (200x150)
5. Add very large node (300x250)

**Expected Results:**

- ✓ All nodes horizontally aligned (150px gaps)
- ✓ All nodes vertically centered in container
- ✓ Container height matches tallest node + padding (250 + 100 = 350px)
- ✓ Container width: sum of widths + gaps + padding
  - (60 + 100 + 200 + 300) + (150 \* 3) + 100 = 1210px

---

**Test Case 9e: Container at Canvas Edge**

**Steps:**

1. Create container at canvas edge (x: 0, y: 0)
2. Add nodes to container
3. Verify positioning doesn't go off-canvas

**Expected Results:**

- ✓ Nodes positioned correctly within container
- ✓ No negative coordinates
- ✓ Container may resize but stays within canvas bounds
- ✓ Scrolling available if container exceeds viewport

---

**Test Case 9f: Overlapping Nodes Prevention**

**Steps:**

1. Manually create scenario where nodes might overlap
2. Trigger auto-positioning
3. Verify no overlaps

**Expected Results:**

- ✓ Auto-positioning prevents all overlaps
- ✓ Minimum 150px gap enforced
- ✓ All nodes fully visible within container
- ✓ No z-index stacking issues

---

**Test Case 9g: Container Deletion With Children**

**Steps:**

1. Create container with 5 child nodes
2. Select container
3. Press Delete key
4. Observe behavior

**Expected Results:**

- ✓ Confirmation dialog: "Delete container and all children?"
- ✓ If confirmed: Container and all children deleted
- ✓ If cancelled: No changes
- ✓ No orphaned nodes left on canvas

**Pass Criteria:** All edge cases handled gracefully, no crashes or undefined behavior

---

## Test Summary

**Total Test Cases:** 9 major tests (2.1 - 2.9) with multiple variations

**Estimated Testing Time:**

- Quick smoke test: 20 minutes (Tests 2.1, 2.2, 2.3)
- Full test suite: 3-4 hours

**Critical Path Tests:**

- 2.1 (Basic Container Dropping)
- 2.2 (Sequence Container Positioning)
- 2.3 (Parallel Container Positioning)
- 2.4 (Insertion Index Logic)
- 2.5 (Container Resizing)

**Pass Criteria:**

- All auto-positioning calculations exact (within 1px tolerance)
- Container resizing smooth and correct
- No position conflicts or overlapping nodes
- Performance acceptable with realistic workloads (up to 50 nodes)
- Nested containers work correctly
- All edge cases handled without errors
