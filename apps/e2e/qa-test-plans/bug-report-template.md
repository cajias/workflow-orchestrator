# Bug Report Template

Use this template when filing bugs found during Phase 2 testing.

---

## Bug Report

**Bug ID:** [Auto-generated or manual number]

**Date Reported:** YYYY-MM-DD

**Reported By:** [Your Name]

---

### Title

**Brief, descriptive title (60 characters max):**

```
Example: "Properties panel doesn't update when node moved"
Example: "MCP tree search crashes with special characters"
Example: "Auto-positioning incorrect in parallel containers"
```

---

### Severity

Select one:

- [ ] **Critical** - Application crashes, data loss, security vulnerability
- [ ] **High** - Core feature completely broken, blocking work
- [ ] **Medium** - Feature partially broken, workaround exists
- [ ] **Low** - Minor issue, cosmetic, doesn't affect functionality

---

### Priority

Select one:

- [ ] **P0** - Must fix before release, blocks testing
- [ ] **P1** - Should fix before release
- [ ] **P2** - Should fix soon after release
- [ ] **P3** - Nice to have, fix when possible

---

### Component

Select applicable component(s):

- [ ] MCP Tree View
- [ ] Container Drag-Drop / Auto-Positioning
- [ ] Properties Panel
- [ ] Node Properties
- [ ] Edge Properties
- [ ] Collapsible Sections
- [ ] Search/Filter
- [ ] Workflow Save/Load
- [ ] Other (specify): **\*\***\_\_\_**\*\***

---

### Environment

**Browser:**

- [ ] Chrome (version: **\_\_**)
- [ ] Firefox (version: **\_\_**)
- [ ] Safari (version: **\_\_**)
- [ ] Edge (version: **\_\_**)
- [ ] Other: **\*\***\_\_\_**\*\***

**Operating System:**

- [ ] Windows 10/11
- [ ] macOS (version: **\_\_**)
- [ ] Linux (distribution: **\_\_**)

**Screen Resolution:**

- Dimensions: **\_** x **\_**

**Additional Environment Details:**

- Backend API version: **\*\***\_\_\_**\*\***
- Database: **\*\***\_\_\_**\*\***
- Any relevant configuration: **\*\***\_\_\_**\*\***

---

### Steps to Reproduce

**Clear, numbered steps to reproduce the bug:**

1. Navigate to workflow editor page
2. Click on [specific element]
3. Enter [specific value]
4. Observe [what happens]

**Example:**

```
1. Open workflow editor
2. Create a sequence container
3. Drag 3 task nodes into the container
4. Observe that the third node overlaps the second node (BUG)
```

**Reproducibility:**

- [ ] Always (100% of the time)
- [ ] Frequently (> 50%)
- [ ] Sometimes (< 50%)
- [ ] Once (couldn't reproduce)

---

### Expected Behavior

**What should happen:**

```
Example: "The third node should be positioned below the second node with a 150px gap between them."
```

---

### Actual Behavior

**What actually happens:**

```
Example: "The third node is positioned at y=500, which overlaps with the second node at y=450. The gap is 0px instead of 150px."
```

---

### Visual Evidence

**Screenshots/Videos:**

Attach screenshots or screen recordings showing the issue.

- Screenshot 1: [Before action]
- Screenshot 2: [During action]
- Screenshot 3: [After action - showing bug]

**How to capture:**

- macOS: Cmd+Shift+4 (screenshot), Cmd+Shift+5 (screen recording)
- Windows: Win+Shift+S (screenshot), Win+G (screen recording)

---

### Console Errors

**Browser console output (if applicable):**

```
Paste any errors from browser console here.

Example:
Error: Cannot read property 'position' of undefined
    at autoPositionNode (useAutoPosition.ts:45)
    at onNodeDragStop (FlowCanvas.tsx:123)
    ...
```

**How to access:**

- Chrome/Edge: F12 → Console tab
- Firefox: F12 → Console tab
- Safari: Cmd+Option+C → Console tab

---

### Network Activity

**If related to API calls:**

**Request:**

- URL: **\*\***\_\_\_**\*\***
- Method: **\*\***\_\_\_**\*\***
- Status Code: **\*\***\_\_\_**\*\***

**Response:**

```json
Paste response body if relevant
```

---

### Impact

**Who is affected:**

- [ ] All users
- [ ] Users with specific setup (describe): **\*\***\_\_\_**\*\***
- [ ] Only reproducible in test environment

**Functional impact:**

- [ ] Blocking: Cannot complete workflow
- [ ] Workaround exists: (describe): **\*\***\_\_\_**\*\***
- [ ] Cosmetic only

---

### Additional Context

**Any other relevant information:**

```
Example: "This issue started appearing after implementing the auto-resize feature for containers. It only happens when dragging nodes rapidly (< 1 second between drops). Dragging slowly works fine."
```

**Related Issues:**

- Related to bug #XXX
- May be caused by PR #YYY

---

### Suggested Fix (Optional)

**If you have ideas for fixing:**

```
Example: "The auto-positioning calculation doesn't account for nodes that are still animating from a previous position. Adding a check for `isAnimating` flag might fix this."
```

**Code Reference (if applicable):**

- File: `apps/web/src/hooks/useAutoPosition.ts`
- Line: 45-52
- Function: `autoPositionNode()`

---

### Testing Notes

**How to verify fix:**

1. Apply the fix
2. [Specific test steps to verify]
3. Expected result: [what should happen after fix]

**Regression testing:**

- [ ] Test with 1 node in container
- [ ] Test with 10 nodes in container
- [ ] Test rapid dragging
- [ ] Test slow dragging
- [ ] Test in different browsers

---

## Example Bug Report

---

### Title

Properties panel shows stale data after deleting node

### Severity

**Medium** - Feature partially broken, workaround exists

### Priority

**P1** - Should fix before release

### Component

- [x] Properties Panel

### Environment

- **Browser:** Chrome 120.0.6099.129
- **OS:** macOS 14.2
- **Resolution:** 1920x1080

### Steps to Reproduce

1. Open workflow editor
2. Create two task nodes (Node A and Node B)
3. Select Node A (properties panel opens showing Node A details)
4. While properties panel is open, select Node B from canvas
5. Press Delete key to delete Node B
6. Observe properties panel

### Expected Behavior

Properties panel should close or show empty state after Node B is deleted

### Actual Behavior

Properties panel still shows Node B properties even though Node B no longer exists on canvas. Editing any property causes console error.

### Visual Evidence

[Screenshot showing properties panel with deleted node data]

### Console Errors

```
Error: Cannot update properties of node that no longer exists
    at handlePropertyChange (PropertiesPanel.tsx:89)
    at onChange (NodeProperties.tsx:45)
TypeError: Cannot read properties of undefined (reading 'position')
    at NodeProperties.tsx:67
```

### Impact

**Who is affected:** All users who delete nodes while properties panel is open

**Functional impact:** Workaround exists - close panel before deleting, or deselect node first

### Additional Context

This appears to be a state management issue. The properties panel doesn't listen for node deletion events, so it continues to show cached data for the deleted node.

### Suggested Fix

Add a useEffect hook in PropertiesPanel component that listens for node deletions:

```typescript
useEffect(() => {
  if (selectedNode && !nodes.find((n) => n.id === selectedNode.id)) {
    // Selected node was deleted
    onClose();
  }
}, [nodes, selectedNode]);
```

### Testing Notes

**How to verify fix:**

1. Apply the fix
2. Follow steps to reproduce
3. Expected: Properties panel closes when node is deleted
4. Test deleting via keyboard (Delete key) and via toolbar button

**Regression testing:**

- [x] Delete node with panel closed
- [x] Delete node with panel open
- [x] Delete multiple nodes
- [x] Delete node then undo

---

## Submission

**Where to file bugs:**

- **GitHub Issues:** <https://github.com/cajias/workflow-orchestrator/issues>
- **Label:** `bug`, `phase-2`, `qa-testing`
- **Milestone:** `Phase 2 Release`

**Notifications:**

- Assign to: [@team-lead]
- CC: [@qa-lead, @dev-lead]

---

## Bug Lifecycle

1. **New** - Bug reported
2. **Confirmed** - Bug reproduced by team
3. **Assigned** - Developer assigned to fix
4. **In Progress** - Fix being implemented
5. **Fixed** - Fix committed to branch
6. **Verified** - QA verified fix works
7. **Closed** - Issue closed

---

## Templates for Common Issues

### Template: Crash/Freeze

**Title:** Application freezes when [action]

**Severity:** Critical

**Steps:**

1. [Action that causes freeze]
2. Wait for application to become unresponsive
3. [State of application when it freezes]

**Console:** [Any errors before freeze]

---

### Template: Visual Bug

**Title:** [Element] displays incorrectly on [browser]

**Severity:** Low - Medium

**Steps:**

1. Open [page/component]
2. Observe visual rendering
3. Compare to design mockup

**Screenshots:** [Before/After, Expected/Actual]

---

### Template: Performance Issue

**Title:** [Operation] takes too long / lags

**Severity:** Medium

**Steps:**

1. Perform [operation]
2. Measure time using DevTools Performance profiler
3. Note: Takes [X] seconds, expected < [Y] seconds

**Performance Data:** [Screenshot of performance profile]

---

## Quick Checklist

Before submitting, verify:

- [ ] Clear, descriptive title
- [ ] Severity and priority assigned
- [ ] All steps to reproduce listed
- [ ] Expected vs actual behavior described
- [ ] Screenshots attached (if visual bug)
- [ ] Console errors included (if applicable)
- [ ] Browser and OS specified
- [ ] Reproducibility rate noted
- [ ] Impact described

---

## Contact

**Questions about bug reporting:**

- QA Lead: [email]
- Documentation: See `/docs/qa-process.md`
