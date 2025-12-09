# Test Plan: Accessibility Tests

## Overview

Accessibility tests ensure Phase 2 features are usable by all users, including those using assistive technologies.

**Standards:** WCAG 2.1 Level AA Compliance

---

## A11Y-1: Screen Reader Support

**Objective:** Verify full screen reader compatibility

### Testing Tools

**Recommended Screen Readers:**

- **Windows:** NVDA (free), JAWS
- **macOS:** VoiceOver (built-in)
- **Linux:** Orca

---

### A11Y-1.1: MCP Tree View Screen Reader Test

**Test Case: Navigate MCP Tree With Screen Reader**

**Steps:**

1. Enable screen reader (VoiceOver on Mac: Cmd+F5)
2. Tab to MCP Tree View
3. Navigate through servers using arrow keys
4. Listen to announcements

**Expected Announcements:**

**Tree Navigation:**

- ✓ "MCP Servers, navigation landmark"
- ✓ "Tree, 20 servers"
- ✓ "Search servers and tools, search field"

**Server Item:**

- ✓ "Example Server, collapsed, button, 5 tools"
- ✓ "Press Enter to expand"

**After Expanding:**

- ✓ "Example Server, expanded, button"
- ✓ "5 tools"

**Tool Item:**

- ✓ "FetchData, tree item, draggable"
- ✓ "Drag to canvas to add"

**Refresh Button:**

- ✓ "Refresh MCP servers, button"

**Search Results:**

- ✓ "Showing 3 of 20 servers"
- ✓ "3 results for 'fetch'"

---

**Test Case: Drag Operation Announcement**

**Steps:**

1. With screen reader active
2. Select a tool in MCP tree
3. Initiate drag (if keyboard drag supported)
4. Listen to announcements

**Expected:**

- ✓ "FetchData, grabbed"
- ✓ "Dragging FetchData tool"
- ✓ On drop: "FetchData added to canvas at position 200, 300"

---

### A11Y-1.2: Properties Panel Screen Reader Test

**Test Case: Navigate Properties Panel**

**Steps:**

1. Select a node (properties panel opens)
2. Tab through panel fields
3. Listen to announcements

**Expected Announcements:**

**Panel Landmark:**

- ✓ "Properties Panel, complementary"
- ✓ "Node Properties, heading level 2"

**Form Fields:**

- ✓ "Label, edit text, Task 1" (current value)
- ✓ "Description, edit text, multiline"
- ✓ "Position X, spin button, 100" (number input)
- ✓ "Position Y, spin button, 200"

**Collapsible Sections:**

- ✓ "Node Configuration, button, collapsed"
- ✓ "Press Enter to expand"
- ✓ After expanding: "Node Configuration, expanded"

**Required Fields:**

- ✓ "Label, required, edit text"

**Error States:**

- ✓ "Label, invalid, Label is required"
- ✓ Error message announced: "Error: Label is required"

**Success States:**

- ✓ "Changes saved" (after auto-save)

---

### A11Y-1.3: Edge Properties Screen Reader Test

**Test Case: Edit Edge With Screen Reader**

**Steps:**

1. Select edge
2. Navigate properties panel
3. Listen to announcements

**Expected:**

- ✓ "Edge Properties, heading"
- ✓ "Source node: Task A, read-only"
- ✓ "Target node: Task B, read-only"
- ✓ "Edge type, combo box, default"
- ✓ "Animated, checkbox, not checked"

---

### A11Y-1.4: ARIA Attributes Verification

**Verify ARIA attributes on key elements:**

**MCP Tree:**

```html
<div role="tree" aria-label="MCP Servers">
  <div role="treeitem" aria-expanded="false" aria-label="Server 1, 5 tools">
    <div role="group">
      <div role="treeitem" aria-label="FetchData tool, draggable"></div>
    </div>
  </div>
</div>
```

**Properties Panel:**

```html
<aside role="complementary" aria-label="Properties Panel">
  <h2>Node Properties</h2>
  <form>
    <label for="node-label">Label <span aria-label="required">*</span></label>
    <input id="node-label" aria-required="true" aria-invalid="false" />
    <div role="alert" aria-live="polite" id="label-error"></div>
  </form>
</aside>
```

**Collapsible Sections:**

```html
<button aria-expanded="false" aria-controls="config-section" id="config-header">
  Node Configuration
</button>
<div id="config-section" aria-labelledby="config-header" hidden>
  <!-- content -->
</div>
```

**Pass Criteria:** All elements properly labeled, screen reader can navigate and use all features

---

## A11Y-2: Keyboard Navigation

**Objective:** Verify full keyboard accessibility

### A11Y-2.1: Keyboard-Only Workflow Creation

**Test Case: Create Workflow Without Mouse**

**Steps:**

1. Use only keyboard (no mouse)
2. Navigate to workflow editor
3. Create workflow:
   - Add nodes
   - Position nodes (arrow keys)
   - Connect nodes
   - Edit properties
   - Save workflow

**Keyboard Operations to Support:**

**Navigation:**

- ✓ **Tab**: Move focus forward
- ✓ **Shift+Tab**: Move focus backward
- ✓ **Arrow keys**: Navigate tree, move nodes
- ✓ **Home/End**: Jump to start/end of list

**Actions:**

- ✓ **Enter/Space**: Activate button, toggle checkbox
- ✓ **Escape**: Close panels, cancel operations
- ✓ **Cmd+Z**: Undo
- ✓ **Cmd+Shift+Z**: Redo
- ✓ **Cmd+C/V**: Copy/paste
- ✓ **Delete**: Delete selected element

**Expected Results:**

- ✓ All functionality accessible via keyboard
- ✓ Logical tab order throughout application
- ✓ No keyboard traps (can always tab out)
- ✓ Focus visible at all times
- ✓ Shortcuts work consistently

---

**Test Case: Tab Order Verification**

**Expected Tab Order:**

1. Main toolbar buttons
2. MCP tree view search
3. MCP tree servers/tools
4. Canvas area (nodes selectable)
5. Properties panel (when open)
   - Close button
   - Form fields (top to bottom)
   - Section headers
6. Status bar / footer

**Verification:**

- ✓ Tab order logical and intuitive
- ✓ No unexpected jumps
- ✓ Consistent left-to-right, top-to-bottom flow

---

### A11Y-2.2: Focus Management

**Test Case: Focus After Modal/Panel Actions**

**Scenarios:**

**Open Properties Panel:**

- ✓ Focus moves to first editable field in panel
- ✓ OR: Focus remains on selected node (acceptable)

**Close Properties Panel:**

- ✓ Focus returns to last focused element before panel opened
- ✓ OR: Focus moves to selected node on canvas

**Open Modal Dialog:**

- ✓ Focus moves to first interactive element in modal
- ✓ Tab cycles within modal (focus trap)
- ✓ Escape closes modal
- ✓ Focus returns to trigger element after close

**After Deleting Node:**

- ✓ Focus moves to next node (if exists)
- ✓ OR: Focus moves to canvas
- ✓ Not: Focus lost or on deleted element

---

**Test Case: Focus Visible**

**Steps:**

1. Tab through all interactive elements
2. Verify focus indicator visible

**Expected Results:**

- ✓ All focusable elements have visible focus ring
- ✓ Focus ring color: #2563eb (primary blue)
- ✓ Focus ring width: 2px
- ✓ Focus ring offset: 2px from element
- ✓ High contrast (3:1 minimum with background)
- ✓ Focus ring visible on all backgrounds

**CSS Verification:**

```css
:focus {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}

:focus:not(:focus-visible) {
  outline: none; /* Only for mouse clicks */
}

:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}
```

---

### A11Y-2.3: Keyboard Shortcuts

**Test Case: All Shortcuts Documented and Working**

**Standard Shortcuts:**

| Shortcut         | Action                           | Status |
| ---------------- | -------------------------------- | ------ |
| Tab              | Next element                     | ✓      |
| Shift+Tab        | Previous element                 | ✓      |
| Enter            | Activate button/link             | ✓      |
| Space            | Toggle checkbox, activate button | ✓      |
| Escape           | Close panel/dialog, cancel       | ✓      |
| Arrow Keys       | Navigate lists/trees             | ✓      |
| Cmd/Ctrl+Z       | Undo                             | ✓      |
| Cmd/Ctrl+Shift+Z | Redo                             | ✓      |
| Cmd/Ctrl+C       | Copy                             | ✓      |
| Cmd/Ctrl+V       | Paste                            | ✓      |
| Cmd/Ctrl+X       | Cut                              | ✓      |
| Delete/Backspace | Delete selected                  | ✓      |
| Cmd/Ctrl+A       | Select all                       | ✓      |
| Cmd/Ctrl+S       | Save                             | ✓      |

**Expected:**

- ✓ All shortcuts functional
- ✓ Shortcuts don't conflict with browser shortcuts
- ✓ Shortcuts documented (help menu or tooltip)

**Pass Criteria:** Full keyboard navigation, no keyboard traps, all shortcuts work

---

## A11Y-3: Color Contrast

**Objective:** Verify sufficient color contrast for readability

**Standard:** WCAG 2.1 AA

- **Normal text (< 18px):** 4.5:1 contrast ratio minimum
- **Large text (≥ 18px or 14px bold):** 3:1 contrast ratio minimum
- **UI components:** 3:1 contrast ratio minimum

### A11Y-3.1: Text Contrast

**Test Case: Verify Text Contrast Ratios**

**Tools:**

- Chrome DevTools → Accessibility
- WebAIM Contrast Checker
- axe DevTools

**Elements to Check:**

**MCP Tree View:**

- Server names (dark text on light background)
  - Expected: #111827 on #ffffff = 19.0:1 ✓
- Tool names (gray text on light background)
  - Expected: #6b7280 on #ffffff = 5.8:1 ✓
- Search placeholder text
  - Expected: #9ca3af on #ffffff = 3.8:1 ✓

**Properties Panel:**

- Form labels (#111827 on #ffffff) = 19.0:1 ✓
- Input text (#111827 on #f9fafb) = 18.2:1 ✓
- Placeholder text (#9ca3af on #ffffff) = 3.8:1 ✓
- Error text (#dc2626 on #ffffff) = 5.5:1 ✓

**Buttons:**

- Primary button text (#ffffff on #2563eb) = 9.2:1 ✓
- Secondary button text (#111827 on #e5e7eb) = 14.5:1 ✓

**Expected Results:**

- ✓ All text meets or exceeds minimum contrast ratio
- ✓ No accessibility violations reported by tools

---

**Test Case: Focus Indicator Contrast**

**Check:**

- Focus ring (#2563eb) against various backgrounds
- Focus ring must have 3:1 contrast with background

**Expected:**

- ✓ Blue focus ring visible on white background: 8.6:1 ✓
- ✓ Blue focus ring visible on light gray: 7.2:1 ✓
- ✓ Blue focus ring visible on dark backgrounds: > 3:1 ✓

---

### A11Y-3.2: Color Independence

**Test Case: Information Not Conveyed By Color Alone**

**Scenarios to Check:**

**Error States:**

- ✓ Error text (red color) PLUS error icon (✕)
- ✓ Error text (red color) PLUS error message text
- ✓ Not relying on red border alone

**Success States:**

- ✓ Success text (green color) PLUS checkmark icon (✓)
- ✓ Success message text

**Node States:**

- ✓ Selected nodes: color change PLUS border/outline change
- ✓ Disabled nodes: color change PLUS opacity change PLUS cursor change

**Edge Types:**

- ✓ Conditional edge: blue color PLUS dashed line
- ✓ Error edge: red color PLUS thicker line
- ✓ Success edge: green color PLUS specific arrow style

**Expected:**

- ✓ Color used to enhance, not as sole indicator
- ✓ Multiple cues for all states (color + icon/pattern/text)

**Pass Criteria:** All text and UI components meet contrast requirements, information not conveyed by color alone

---

## A11Y-4: Semantic HTML

**Objective:** Verify proper semantic HTML structure

**Test Case: Semantic Elements Used**

**Expected Structure:**

```html
<header role="banner">
  <!-- Site header/navigation -->
</header>

<main role="main">
  <nav aria-label="MCP Servers" role="navigation">
    <!-- MCP Tree View -->
  </nav>

  <section aria-label="Workflow Canvas">
    <!-- Main canvas -->
  </section>

  <aside role="complementary" aria-label="Properties Panel">
    <!-- Properties panel -->
  </aside>
</main>

<footer role="contentinfo">
  <!-- Footer -->
</footer>
```

**Verification:**

- ✓ Proper landmark roles (banner, main, navigation, complementary, contentinfo)
- ✓ Headings in logical order (h1, h2, h3)
- ✓ Forms use <form> element
- ✓ Buttons use <button> element (not <div> with click handler)
- ✓ Links use <a> element
- ✓ Lists use <ul>, <ol>, <li> elements

---

**Test Case: Headings Hierarchy**

**Expected Hierarchy:**

```
h1: Workflow Editor (page title)
  h2: MCP Servers (tree view)
  h2: Node Properties (panel title)
    h3: Node Configuration (section)
    h3: Styling (section)
  h2: Edge Properties (panel title)
    h3: Edge Configuration
```

**Verification:**

- ✓ No skipped heading levels (e.g., h1 → h3)
- ✓ Logical document outline
- ✓ Headings describe content

**Pass Criteria:** Proper semantic HTML, logical document structure, correct landmark usage

---

## A11Y-5: Forms Accessibility

**Test Case: Form Labels and Instructions**

**Requirements:**

- Every input has associated <label>
- Labels use `for` attribute matching input `id`
- Required fields marked with `aria-required="true"` or `required` attribute
- Error messages associated with inputs via `aria-describedby`

**Example:**

```html
<label for="node-label"> Label <span aria-label="required">*</span> </label>
<input
  id="node-label"
  name="label"
  aria-required="true"
  aria-invalid="false"
  aria-describedby="label-help label-error"
/>
<div id="label-help" class="help-text">Enter a descriptive label for this node</div>
<div id="label-error" class="error-text" role="alert"></div>
```

**Verification:**

- ✓ All inputs have labels
- ✓ Labels visible and properly associated
- ✓ Required fields indicated (visually and programmatically)
- ✓ Help text available and associated
- ✓ Error messages announced by screen readers

**Pass Criteria:** All forms fully accessible, proper labeling, error handling

---

## A11Y-6: Alternative Text

**Test Case: Images Have Alt Text**

**Elements to Check:**

- Icons in MCP tree (server icons, tool icons)
- Icons in properties panel
- Icons in toolbar

**Expected:**

- ✓ Decorative icons: `aria-hidden="true"` (not announced)
- ✓ Functional icons: `aria-label` describing function
  - Example: `<button aria-label="Refresh MCP servers"><RefreshIcon /></button>`
- ✓ Informational images: `alt` text describing content

**Pass Criteria:** All images have appropriate alternative text or marked as decorative

---

## A11Y-7: Automated Testing

**Test Case: Run Automated Accessibility Checks**

**Tools:**

- **axe DevTools** (browser extension)
- **Lighthouse** (Chrome DevTools)
- **Pa11y** (command line)
- **WAVE** (browser extension)

**Steps:**

1. Open workflow editor
2. Run axe DevTools scan
3. Run Lighthouse accessibility audit
4. Review violations

**Expected Results:**

- ✓ Zero critical violations
- ✓ Lighthouse accessibility score ≥ 95
- ✓ All serious issues addressed
- ✓ Minor issues documented (if can't fix)

**Common Issues to Check:**

- Missing alt text
- Low color contrast
- Missing form labels
- Incorrect heading order
- Missing ARIA attributes
- Keyboard traps

**Pass Criteria:** Automated tools report no critical accessibility violations

---

## Test Summary

**Total Accessibility Test Categories:** 7

**Estimated Testing Time:**

- Quick accessibility check: 45 minutes (automated tools + keyboard test)
- Full accessibility suite: 3-4 hours (includes screen reader testing)

**Critical Accessibility Tests:**

- A11Y-1 (Screen Reader Support)
- A11Y-2 (Keyboard Navigation)
- A11Y-3 (Color Contrast)

**Pass Criteria:**

- WCAG 2.1 Level AA compliant
- Fully keyboard accessible
- Screen reader compatible
- Sufficient color contrast (4.5:1 for text, 3:1 for UI)
- Proper semantic HTML
- All forms accessible
- Automated tools show no critical violations
- Lighthouse accessibility score ≥ 95
