# Workflow Editor Page Context

This document describes what you should see when you visit the Workflow Editor page at `http://localhost:3000/workflows/new`.

**Use this as a reference** when testing - it tells you what a working page should look like.

---

## Page Layout

When you look at the workflow editor, you should see **three main areas**:

```
┌─────────────────────────────────────────────────────────────┐
│  Top Toolbar (workflow name, save button, etc.)             │
├──────────┬───────────────────────────────┬──────────────────┤
│          │                               │                  │
│  Left    │      Main Canvas              │  Right Panel     │
│ Sidebar  │    (workflow diagram)         │ (Properties)     │
│          │                               │ (slides in/out)  │
│          │                               │                  │
│          │                               │                  │
└──────────┴───────────────────────────────┴──────────────────┘
```

---

## Left Sidebar - What You Should See

The left sidebar is a vertical panel on the left side of the screen with a light gray background.

### Section 1: "Add Nodes"

At the top of the sidebar, you should see:

**Heading:** The text "Add Nodes"

**Buttons:** 7 colored buttons stacked vertically:

1. **+ Agent Task** - Blue button
2. **+ Tool** - Orange button
3. **+ Sequence** - Green button
4. **+ Parallel** - Purple button
5. **+ Conditional** - Yellow button
6. **+ Sequence Container** - Green button
7. **+ Parallel Container** - Purple button

**What buttons do:** Clicking any button should add that type of node to the canvas

**How they look:**

- Each button spans the full width of the sidebar
- Text is left-aligned
- Buttons have rounded corners
- When you hover over a button, it gets slightly darker

### Section 2: "MCP Tools"

Below the "Add Nodes" section, you should see:

**Heading:** The text "MCP Tools"

**Search Box:** A text input field with placeholder text "Search tools..."

**Server List:** Below the search box, you should see one or more servers

---

**What a server looks like:**

Each server is displayed as a collapsible item with:

**Server header** (the clickable area):

- **Chevron icon:** A small triangle/arrow (▶) that points right when collapsed
- **Server name:** Text in bold (e.g., "Example Server")
- **Status badges:** Small colored labels on the right showing:
  - "OAuth" (blue badge) - if the server uses OAuth
  - "Secret" (yellow badge) - if the server needs secrets
  - "Enabled" (green badge) or "Disabled" (gray badge)

**What happens when you click the server:**

- The chevron rotates to point down (▼)
- A list of tools appears below the server, indented to the right

**What each tool looks like:**

- **Tool name** in bold, small text (e.g., "FetchData")
- **Tool description** in gray text below the name (e.g., "Fetch data from API")
- Tools are **draggable** - your cursor changes to a "hand" icon when you hover over them
- Background color changes slightly when you hover

---

**Special states:**

**Loading:** If servers are loading, you'll see a spinner and "Loading..." text

**Error:** If there's an error, you'll see a red/pink error box with an error message

**Empty:** If no servers exist, you'll see a 🔍 icon and message "No MCP servers available"

**No search results:** If you search and nothing matches, you'll see "No tools match your search"

---

## Main Canvas - The Center Area

The main canvas is the large area in the center of the screen where you build your workflow.

### What You Should See

**Background:** A dotted grid pattern (light gray dots on white/light background)

**Controls in Bottom-Left Corner:**

- **+ button** - Zoom in
- **- button** - Zoom out
- **Fit view button** - Fit all nodes in view
- **Lock button** - Lock/unlock the canvas

**Mini-Map in Bottom-Right Corner:**

- A small rectangular overview showing the entire canvas
- Any nodes appear as tiny colored rectangles on this mini-map
- Helps you navigate when you have many nodes

---

### What You Can Do on the Canvas

**Drag and Drop:**

- You can drag tools from the MCP Tools list (left sidebar) onto the canvas
- When dragging over the canvas, your cursor should change to indicate you can drop
- Releasing the mouse button creates a new node at that location

**Work with Nodes:**

- **Click a node** to select it (it gets a highlighted border)
- **Drag a node** to move it around the canvas
- Each node type has a different color (agent=blue, tool=orange, etc.)

**Work with Connections (Edges):**

- **Lines connecting nodes** are called edges
- You can **click an edge** to select it
- When hovering near a node, you'll see connection points appear

**Empty Canvas:**

- If you haven't added any nodes yet, the canvas is just the dotted background
- Controls and mini-map are still visible

---

## Right Panel - Properties Panel

The properties panel appears on the right side of the screen when you select a node or edge.

### When Is It Visible?

**Hidden:** When nothing is selected, the panel is completely hidden (off-screen to the right)

**Visible:** When you click a node or edge, the panel slides in from the right

### What You Should See When Panel Opens

**Panel Header (at the top):**

- **Title:** Shows what you selected
  - Example: "agent Properties" if you selected an agent node
  - Example: "Edge Properties" if you selected an edge (connection line)
- **Close button:** An ✕ symbol in the top-right corner

**Panel Content (below the header):**

The panel shows different things depending on what you selected:

**If you selected a node:**

- A collapsible section titled "Node Configuration"
- Click the section header to expand/collapse it
- When expanded: You'll see form fields to edit the node's properties
- The section header has a ▼ chevron that rotates when you click it

**If you selected an edge:**

- A collapsible section titled "Edge Configuration"
- Click the section header to expand/collapse it
- When expanded: You'll see form fields to edit the edge's properties

**If nothing is selected:**

- You'll see a 📋 icon
- Text saying "Select a node or edge to view its properties"

---

### How to Use It

**Open the panel:** Click any node or edge on the canvas

**Close the panel:**

- Click the ✕ button in the top-right
- OR click on an empty area of the canvas

**Panel animation:** The panel smoothly slides in/out (takes about 300ms)

---

## Drag-and-Drop Behavior

### From MCP Tree to Canvas

1. **Drag Start:**
   - Click and hold on a tool in MCP tree
   - Cursor changes to "grabbing"
   - Tool appears slightly elevated (hover state)

2. **Drag Over Canvas:**
   - Cursor changes to indicate "copy" operation
   - Canvas accepts drop (no visual rejection)

3. **Drop:**
   - Release mouse over canvas
   - New tool node created at drop position
   - Node appears on canvas
   - (Expected: Properties panel should open for new node)

---

## Expected Behavior Summary

**On Page Load:**

- Left sidebar visible with "Add Nodes" buttons and MCP tree
- Main canvas empty with dotted background
- Right panel hidden (no selection)
- MCP tree shows loading state, then loads servers

**On MCP Tree Interaction:**

- Search filters servers/tools in real-time
- Clicking server header expands/collapses tool list
- Chevron rotates when expanding/collapsing
- Dragging tool shows drag cursor

**On Canvas Interaction:**

- Clicking node opens properties panel on right
- Clicking edge opens edge properties panel
- Clicking empty canvas closes properties panel
- Dragging node moves it around canvas

**On Properties Panel:**

- Slides in smoothly when opening (300ms transition)
- Slides out when closing
- Collapsible sections expand/collapse on click
- Close button (✕) closes panel

---

## Common Issues to Watch For

1. **MCP Tree not loading:** Check for error state or infinite loading
2. **Search not filtering:** Type in search box, verify results update
3. **Drag-drop not working:** Verify drop creates node on canvas
4. **Properties panel stuck:** Check if panel opens/closes on selection
5. **Collapsible sections not working:** Verify chevron rotates and content shows/hides
6. **Layout issues:** Check sidebar widths, canvas fills space, no overlapping

---

## Testing Notes

When testing, report exactly what you observe:

- What elements are visible/missing
- What text/labels you see
- What happens when you interact (click, drag, type)
- Any error messages
- Any visual glitches or layout issues

Use this format:

```
✓ PASS: I can see [expected element] with [expected text]
✗ FAIL: [Expected element] is not visible
⚠ ISSUE: I see [element] but [describe problem]
```
