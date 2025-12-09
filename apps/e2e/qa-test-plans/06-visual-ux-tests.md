# Test Plan: Visual/UX Tests

## Overview

Visual and UX tests ensure Phase 2 components match the design system, provide good user experience, and maintain visual consistency with existing UI.

---

## VIS-1: Responsive Layout

**Objective:** Verify UI adapts to different screen sizes

**Test Case 1.1: Desktop - Full HD (1920x1080)**

**Steps:**

1. Open workflow editor on 1920x1080 display
2. Observe layout

**Expected Results:**

- ✓ MCP tree view width: 280px (fixed)
- ✓ Properties panel width: 320px (fixed)
- ✓ Canvas area: ~1320px wide (remaining space)
- ✓ All UI elements comfortably fit
- ✓ No horizontal scrolling required
- ✓ Toolbar buttons properly spaced
- ✓ Text readable and not cramped

---

**Test Case 1.2: Desktop - Standard HD (1366x768)**

**Steps:**

1. Resize browser window to 1366x768
2. Observe layout adjustments

**Expected Results:**

- ✓ MCP tree view remains 280px (or slightly narrower)
- ✓ Properties panel remains 320px
- ✓ Canvas area: ~766px wide
- ✓ Still usable, no major layout issues
- ✓ May need to scroll canvas to see full workflow
- ✓ All controls accessible
- ✓ Text still readable

---

**Test Case 1.3: Laptop - Small Screen (1280x720)**

**Steps:**

1. Resize to 1280x720
2. Test functionality

**Expected Results:**

- ✓ MCP tree may collapse or reduce width (260px)
- ✓ Properties panel may overlay canvas instead of side-by-side
- ✓ Canvas remains usable
- ✓ Toggle buttons for panels may appear
- ✓ Core functionality maintained

---

**Test Case 1.4: Ultrawide Display (2560x1080)**

**Steps:**

1. Open on ultrawide monitor
2. Observe layout

**Expected Results:**

- ✓ Panels don't expand beyond max widths
- ✓ Extra space given to canvas area
- ✓ Layout doesn't look stretched
- ✓ Comfortable working space

---

**Test Case 1.5: Vertical Space - Short Viewport (1920x800)**

**Steps:**

1. Reduce browser height to 800px
2. Test scrolling behavior

**Expected Results:**

- ✓ MCP tree view scrollable if content exceeds height
- ✓ Properties panel scrollable if content exceeds height
- ✓ Canvas viewport shows scrollbars
- ✓ Header/toolbar remains visible (sticky)
- ✓ No content clipped

**Pass Criteria:** UI usable at all common screen resolutions, graceful degradation on smaller screens

---

## VIS-2: Theme Consistency

**Objective:** Verify all Phase 2 components match application theme

**Color Palette Check:**

**Primary Colors:**

- Primary Blue: #2563eb
- Primary Hover: #1d4ed8
- Primary Dark: #1e40af

**Grayscale:**

- Background: #ffffff (light) / #1d1d26 (dark)
- Surface: #f9fafb (light) / #282a36 (dark)
- Border: #e5e7eb (light) / #313442 (dark)
- Text Primary: #111827 (light) / #f8f8f2 (dark)
- Text Secondary: #6b7280 (light) / #c9c9d1 (dark)

**Semantic Colors:**

- Success: #16a34a
- Error: #dc2626
- Warning: #f59e0b
- Info: #2563eb

---

**Test Case 2.1: MCP Tree View Theme**

**Steps:**

1. Inspect MCP tree view styling
2. Verify colors match theme

**Expected Results:**

- ✓ Background: Surface color
- ✓ Server text: Text Primary
- ✓ Tool text: Text Secondary
- ✓ Borders: Border color
- ✓ Hover state: Surface + 5% primary
- ✓ Selected state: Primary light background
- ✓ Icons: Text Secondary color

---

**Test Case 2.2: Properties Panel Theme**

**Steps:**

1. Open properties panel
2. Verify styling

**Expected Results:**

- ✓ Panel background: Surface color
- ✓ Panel border: Border color (1px)
- ✓ Header background: Surface (slightly darker)
- ✓ Header text: Text Primary
- ✓ Form labels: Text Primary
- ✓ Input backgrounds: Background color
- ✓ Input borders: Border color
- ✓ Input text: Text Primary
- ✓ Placeholder text: Text Secondary

---

**Test Case 2.3: Interactive States**

**Elements to Test:**

- Buttons
- Input fields
- Dropdowns
- Collapsible sections
- Draggable items

**States to Verify:**

- **Default:** Base colors from theme
- **Hover:** Lighter/darker by 5-10%
- **Focus:** 2px blue outline (#2563eb)
- **Active:** Primary color background
- **Disabled:** 50% opacity, cursor: not-allowed

**Expected Results:**

- ✓ All states consistent across components
- ✓ Hover effects subtle but visible
- ✓ Focus states clear for accessibility
- ✓ Active states distinguishable
- ✓ Disabled states obvious

---

**Test Case 2.4: Typography**

**Font Specifications:**

- Font Family: 'Inter', sans-serif
- Headings: 600 weight (semi-bold)
- Body: 400 weight (regular)
- Monospace (code): 'Fira Code', monospace

**Font Sizes:**

- H1: 24px
- H2: 20px
- H3: 18px
- Body: 14px
- Small: 12px
- Code: 13px

**Steps:**

1. Inspect all text elements
2. Verify font family and sizes

**Expected Results:**

- ✓ All text uses correct font family
- ✓ Headings use correct weights
- ✓ Font sizes consistent across similar elements
- ✓ Line height: 1.5 for body text
- ✓ Letter spacing: normal (no weird spacing)

---

**Test Case 2.5: Spacing (8px Grid)**

**Steps:**

1. Inspect spacing between elements
2. Verify adherence to 8px grid

**Expected Results:**

- ✓ Padding: multiples of 8px (8, 16, 24, 32)
- ✓ Margins: multiples of 8px
- ✓ Gap between elements: 8, 16, or 24px
- ✓ Container padding: 16px or 24px
- ✓ Consistent spacing throughout UI

---

**Test Case 2.6: Border Radius**

**Steps:**

1. Inspect rounded corners
2. Verify consistency

**Expected Results:**

- ✓ Small elements (buttons, inputs): 4px radius
- ✓ Medium elements (panels, cards): 8px radius
- ✓ Large elements (modals): 12px radius
- ✓ Consistent across all components

---

**Test Case 2.7: Shadows**

**Steps:**

1. Inspect shadow usage
2. Verify consistency

**Expected Results:**

- ✓ Panels: `box-shadow: 0 2px 8px rgba(0,0,0,0.1)`
- ✓ Modals: `box-shadow: 0 4px 16px rgba(0,0,0,0.15)`
- ✓ Dropdown menus: `box-shadow: 0 2px 12px rgba(0,0,0,0.12)`
- ✓ Consistent shadow direction (down)
- ✓ No excessive shadows

**Pass Criteria:** All components match theme colors, typography, spacing, and styling standards

---

## VIS-3: Animation Smoothness

**Objective:** Verify all animations perform at 60fps

**Animations to Test:**

**1. Properties Panel Slide**

- **Animation:** Translate X (320px → 0)
- **Duration:** 300ms
- **Easing:** ease-in-out
- **Expected:** Smooth slide with no stuttering

**2. MCP Tree Server Expand/Collapse**

- **Animation:** Height (0 → auto)
- **Duration:** 200ms
- **Easing:** ease-out
- **Expected:** Smooth expansion/collapse

**3. Collapsible Section Expand/Collapse**

- **Animation:** Height (0 → auto), Chevron rotate (90deg)
- **Duration:** 200ms
- **Easing:** ease-in-out
- **Expected:** Synchronized animation of height and chevron

**4. Drop Zone Indicator**

- **Animation:** Fade in/out, position shift
- **Duration:** 150ms
- **Easing:** ease-in
- **Expected:** Appears quickly, follows cursor smoothly

**5. Node Drag Preview**

- **Animation:** Follow cursor (transform: translate)
- **Duration:** Real-time (< 16ms latency)
- **Expected:** No lag between cursor and preview

**6. Container Resize**

- **Animation:** Width/height smooth transition
- **Duration:** 200ms
- **Easing:** ease-out
- **Expected:** Smooth resize, children reposition smoothly

**7. Edge Animation (when enabled)**

- **Animation:** Dash offset shift
- **Duration:** 2s (continuous loop)
- **Expected:** Smooth movement, 60fps

---

**Test Case 3.1: Frame Rate Check**

**Tools:**

- Chrome DevTools → Performance
- Firefox Developer Tools → Performance

**Steps:**

1. Open DevTools Performance panel
2. Start recording
3. Trigger each animation type
4. Stop recording
5. Analyze frame rate

**Expected Results:**

- ✓ All animations maintain 60fps
- ✓ No dropped frames during animations
- ✓ No long tasks blocking main thread (> 50ms)
- ✓ Smooth visual appearance

---

**Test Case 3.2: Animation Timing**

**Steps:**

1. Use stopwatch or video recording (60fps)
2. Measure actual animation duration
3. Compare to specified duration

**Expected Results:**

- ✓ Properties panel slide: 300ms ± 20ms
- ✓ Expand/collapse: 200ms ± 20ms
- ✓ Drop indicator: 150ms ± 10ms
- ✓ All animations complete in expected time

---

**Test Case 3.3: Prefers-Reduced-Motion Support**

**Steps:**

1. Enable "Reduce motion" in OS settings
   - macOS: System Preferences → Accessibility → Display → Reduce motion
   - Windows: Settings → Ease of Access → Display → Show animations
2. Reload workflow editor
3. Trigger animations

**Expected Results:**

- ✓ Animations either disabled or significantly reduced (duration < 100ms)
- ✓ Functionality still works (panels open/close instantly)
- ✓ No jarring instant changes
- ✓ Respects user preference

---

**Test Case 3.4: Animation on Low-End Devices**

**Steps:**

1. Test on low-end device or throttled CPU (Chrome DevTools → Performance → CPU 4x slowdown)
2. Trigger animations
3. Observe performance

**Expected Results:**

- ✓ Animations may run slower but remain smooth
- ✓ UI remains responsive
- ✓ No freezing or unresponsive UI
- ✓ Graceful degradation

**Pass Criteria:** All animations 60fps, correct timing, reduced motion supported

---

## VIS-4: Visual Feedback

**Objective:** Ensure user receives clear visual feedback for all actions

**Test Case 4.1: Hover States**

**Elements to Test:**

- MCP tree items (servers, tools)
- Properties panel inputs
- Buttons
- Nodes on canvas
- Edges on canvas
- Toolbar icons

**Expected Results:**

- ✓ Cursor changes appropriately:
  - Pointer for clickable items
  - Grab for draggable items
  - Text for input fields
  - Default for non-interactive areas
- ✓ Background color changes on hover (subtle, 5-10% lighter/darker)
- ✓ Transition smooth (100-150ms)
- ✓ Clear distinction between hoverable and non-hoverable elements

---

**Test Case 4.2: Drag Feedback**

**Steps:**

1. Start dragging MCP tool
2. Observe visual feedback during drag
3. Drag over valid drop zone (canvas)
4. Drag over invalid drop zone (outside canvas)

**Expected Results:**

**During Drag:**

- ✓ Cursor changes to "grabbing" or "move"
- ✓ Drag preview/ghost image shows what's being dragged
- ✓ Original item may appear semi-transparent (50% opacity)

**Valid Drop Zone:**

- ✓ Drop indicator appears (line, box, or highlight)
- ✓ Indicator color: green or blue
- ✓ Cursor shows "copy" or "move" icon

**Invalid Drop Zone:**

- ✓ No drop indicator
- ✓ Cursor shows "not allowed" icon (🚫)
- ✓ Clear visual distinction from valid zones

---

**Test Case 4.3: Loading States**

**Scenarios:**

- MCP tree loading servers
- Workflow loading
- Save operation in progress
- Properties update in progress (debounced)

**Expected Results:**

- ✓ Spinner visible during load
- ✓ Spinner color matches theme
- ✓ Spinner size appropriate (16-24px)
- ✓ Spinner animates smoothly
- ✓ Content area shows skeleton or placeholder
- ✓ "Loading..." text accompanies spinner
- ✓ No blank screens (always show some indicator)

---

**Test Case 4.4: Error States**

**Scenarios:**

- MCP API fails to load
- Invalid input in properties panel
- Failed save operation
- Network error

**Expected Results:**

- ✓ Error message displayed prominently
- ✓ Error icon (⚠️ or ✕) visible
- ✓ Error message text clear and actionable
- ✓ Error color: red (#dc2626)
- ✓ Retry button available (where applicable)
- ✓ Error doesn't block entire UI (localized to affected area)

---

**Test Case 4.5: Success States**

**Scenarios:**

- Workflow saved successfully
- Node properties updated
- Connection established

**Expected Results:**

- ✓ Success message appears (brief, 2-3 seconds)
- ✓ Success icon (✓) visible
- ✓ Success color: green (#16a34a)
- ✓ Message auto-dismisses (doesn't require user action)
- ✓ Optional: Toast notification in corner

---

**Test Case 4.6: Focus States**

**Steps:**

1. Tab through all interactive elements
2. Observe focus indicators

**Expected Results:**

- ✓ Focus ring visible on all focusable elements
- ✓ Focus ring color: blue (#2563eb)
- ✓ Focus ring width: 2px
- ✓ Focus ring offset: 2px from element edge
- ✓ High contrast, visible on all backgrounds
- ✓ No missing focus indicators

---

**Test Case 4.7: Selection States**

**Elements:**

- Nodes on canvas
- Edges on canvas
- Items in lists (MCP tree, etc.)

**Expected Results:**

**Single Selection:**

- ✓ Selected element highlighted
- ✓ Border or background color changes (primary color)
- ✓ Clear visual distinction from unselected

**Multi-Selection:**

- ✓ All selected elements highlighted
- ✓ Count indicator: "3 items selected"
- ✓ Consistent highlighting across all selected

---

**Test Case 4.8: Disabled States**

**Steps:**

1. Identify disabled UI elements
   - Redo button when redo stack empty
   - Save button when no changes made
   - Input fields when read-only
2. Verify visual appearance

**Expected Results:**

- ✓ Disabled elements have reduced opacity (50%)
- ✓ Cursor: not-allowed
- ✓ Text color: grayed out
- ✓ No hover effects on disabled elements
- ✓ Tooltip explains why disabled (optional)

**Pass Criteria:** All user actions have clear visual feedback, states distinguishable

---

## VIS-5: Dark Mode (if applicable)

**Objective:** Verify dark mode support (if implemented)

**Test Case 5.1: Dark Mode Toggle**

**Steps:**

1. Toggle dark mode on (OS setting or app setting)
2. Observe UI changes

**Expected Results:**

- ✓ All components switch to dark theme colors
- ✓ Text remains readable (sufficient contrast)
- ✓ No white flashes during transition
- ✓ Smooth transition (200-300ms)

---

**Test Case 5.2: Dark Mode Colors**

**Expected Dark Theme Palette:**

- Background: #1d1d26
- Surface: #282a36
- Border: #313442
- Text Primary: #f8f8f2
- Text Secondary: #c9c9d1

**Verify:**

- ✓ All components use dark theme colors
- ✓ Sufficient contrast for readability (WCAG AA)
- ✓ No overly bright elements
- ✓ Consistent dark theme across all Phase 2 components

**Pass Criteria:** Dark mode fully supported, all components adapt correctly

---

## Test Summary

**Total Visual/UX Test Categories:** 5

**Estimated Testing Time:**

- Quick visual check: 20 minutes
- Full visual/UX suite: 1.5-2 hours

**Critical Visual Tests:**

- VIS-1 (Responsive Layout)
- VIS-2 (Theme Consistency)
- VIS-3 (Animation Smoothness)
- VIS-4 (Visual Feedback)

**Pass Criteria:**

- UI matches design system
- Consistent styling across all components
- All animations smooth (60fps)
- Clear visual feedback for all interactions
- Responsive to different screen sizes
- Dark mode supported (if applicable)
- Excellent user experience, no confusing UI elements
