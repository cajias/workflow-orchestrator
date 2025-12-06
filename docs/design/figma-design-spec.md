# Workflow Orchestrator - Figma Design Spec

Use these prompts with Figma's First Draft (⌘+K) to generate the UI designs.

---

## Design System

### Colors

```text
Primary:      #2563EB (Blue 600)
Primary Hover: #1D4ED8 (Blue 700)
Secondary:    #6B7280 (Gray 500)
Success:      #10B981 (Emerald 500)
Warning:      #F59E0B (Amber 500)
Error:        #EF4444 (Red 500)
Background:   #F9FAFB (Gray 50)
Surface:      #FFFFFF (White)
Border:       #E5E7EB (Gray 200)
Text Primary: #111827 (Gray 900)
Text Secondary: #6B7280 (Gray 500)
```

### Typography

```text
Font Family: Inter, system-ui, sans-serif
Headings:
  - H1: 30px, Bold (Page titles)
  - H2: 20px, Semibold (Section headers)
  - H3: 14px, Medium (Card titles)
Body: 14px, Regular
Small: 12px, Regular
Mono: JetBrains Mono (for code/IDs)
```

### Spacing Scale

```text
4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px
```

### Border Radius

```text
Small: 4px (buttons, inputs)
Medium: 8px (cards, modals)
Large: 12px (panels)
```

---

## Page 1: Dashboard

```text
Design a workflow orchestrator dashboard with a clean, modern SaaS aesthetic.

Header section:
- Page title "Workflow Orchestrator" in large bold text
- Subtitle "Manage and monitor your agent workflows" in gray

Two-column grid layout below:

LEFT COLUMN - "Workflows" card:
- White card with shadow
- Header with "Workflows" title and blue "New Workflow" button on the right
- List of 3-4 workflow items, each showing:
  - Workflow name in bold
  - Description in gray small text
  - "Updated: [date]" in smallest gray text
  - Hover state with blue left border

RIGHT COLUMN - "Recent Executions" card:
- White card with shadow
- Header with "Recent Executions" title
- List of 3-4 execution items, each showing:
  - Workflow name in bold
  - "Started: [datetime]" in small gray text
  - Status badge on the right (green "completed", blue "running", red "failed")
  - Hover state with blue left border

Background: Light gray (#F9FAFB)
Cards: White with subtle shadow
Accent: Blue (#2563EB)
```

### Component Specs

#### Workflow Card Item

- Height: 80px
- Padding: 16px
- Border: 1px solid #E5E7EB
- Border radius: 8px
- Hover: border-left 3px blue, box-shadow

#### Execution Card Item

- Same as workflow but with status badge
- Status badges: pill shape, 24px height, 12px font

#### Status Badge Colors

- Completed: bg #D1FAE5, text #065F46
- Running: bg #DBEAFE, text #1E40AF
- Failed: bg #FEE2E2, text #991B1B
- Pending: bg #FEF3C7, text #92400E
- Cancelled: bg #F3F4F6, text #374151

---

## Page 2: Workflow Editor

```text
Design a visual workflow editor for AI agent orchestration with a node-based interface.

TOP BAR (sticky header):
- Left side: Two stacked text inputs
  - Large input for "Workflow Name" placeholder (no border, bold text)
  - Smaller input for "Description (optional)" placeholder
- Right side: Button group
  - "Show JSON" outline button
  - "Run" green button (hidden if new workflow)
  - "Save" blue button
  - "Close" outline button

LEFT SIDEBAR (240px wide):
- Title "Add Nodes" in small caps
- Vertical stack of node type buttons:
  - "+ Agent Task" - blue tinted button
  - "+ Sequence" - green tinted button
  - "+ Parallel" - purple tinted button
  - "+ Conditional" - yellow/amber tinted button
- Each button full width, left-aligned text, rounded

MAIN CANVAS (flex grow):
- Light dotted grid background
- Sample workflow nodes connected:
  - Blue "Agent Task" node with icon
  - Green "Sequence" node
  - Nodes connected with curved gray lines
- Bottom right: zoom controls and minimap

Node design:
- 200px wide, rounded corners
- Colored header bar matching type
- White body with node name
- Connection handles on sides (small circles)
```

### Node Specs

#### Agent Task Node

- Header: #3B82F6 (Blue)
- Icon: Robot/AI icon
- Fields: Name, Prompt

#### Sequence Node

- Header: #10B981 (Green)
- Icon: Arrow down list
- Shows child count

#### Parallel Node

- Header: #8B5CF6 (Purple)
- Icon: Split arrows
- Shows child count

#### Conditional Node

- Header: #F59E0B (Amber)
- Icon: Diamond/branch
- Fields: Condition expression

---

## Page 3: Execution View

```text
Design an execution details page for monitoring a running AI workflow.

TOP SECTION:
- Left: Large workflow name as title, "Execution Details" subtitle below
- Right: Button group
  - "Cancel" red button (only if running)
  - "Back to Dashboard" outline button

MAIN CARD (white, shadowed):
- Header bar with:
  - "Status" label on left
  - Status badge on right (large, colored pill)

- Body with info grid:
  - Row 1: "Execution ID" (monospace) | "Workflow ID" (monospace)
  - Row 2: "Started At" datetime | "Completed At" datetime (if finished)

- Error section (conditional, red tinted):
  - Red background panel
  - "Error" label
  - Error message in monospace

- Input section (conditional):
  - "Input" label
  - JSON code block with syntax highlighting

- Output section (conditional):
  - "Output" label
  - JSON code block with syntax highlighting

- Running indicator (conditional):
  - Blue tinted panel
  - Spinning loader icon
  - "Execution in progress..." text
```

---

## Page 4: Agent Terminal

```text
Design a terminal interface for interacting with an AI agent during workflow execution.

SPLIT LAYOUT:

LEFT PANEL (60% width):
- Black terminal background (#1E1E1E)
- Green monospace text (#4ADE80)
- Terminal prompt showing agent output
- Sample text:
  "$ Agent initialized..."
  "$ Analyzing codebase..."
  "> Found 15 files to process"
  "$ Generating implementation..."
- Scrollable content area
- Bottom: Input field with ">" prompt

RIGHT PANEL (40% width):
- White background
- "Agent Status" header
- Status indicators:
  - Connection: green dot + "Connected"
  - Model: "claude-sonnet-4"
  - Token usage: progress bar
- "Current Task" section with task description
- "Tools Used" list showing recent tool calls

BOTTOM BAR:
- "Pause" button
- "Stop" button (red)
- "Clear" button
- Session timer showing duration
```

---

## Component Library

```text
Create a component library for a workflow orchestrator SaaS application.

BUTTONS:
- Primary: Blue filled, white text, rounded
- Secondary: Gray outline, gray text, rounded
- Success: Green filled, white text
- Danger: Red filled, white text
- Ghost: No background, blue text
- All with hover, active, disabled states
- Sizes: Small (32px), Medium (40px), Large (48px)

INPUTS:
- Text input with label above
- Border on focus turns blue
- Error state with red border and message
- Disabled state grayed out

CARDS:
- White background
- Subtle shadow (0 1px 3px rgba)
- 8px border radius
- Optional header bar (colored)

BADGES/PILLS:
- Status badges: Completed, Running, Failed, Pending, Cancelled
- Each with appropriate background and text color
- Rounded pill shape

NAVIGATION:
- Top nav bar with logo, nav links, user avatar
- Breadcrumb component
- Sidebar navigation with icons

TABLES:
- Header row with gray background
- Alternating row colors
- Hover state on rows
- Sortable column headers

MODALS:
- Centered overlay with backdrop blur
- White card with close button
- Title, content, action buttons

TOASTS/ALERTS:
- Success, Warning, Error, Info variants
- Icon on left, message, optional close button
- Slides in from top right
```

---

## Responsive Breakpoints

```text
Mobile: 375px
Tablet: 768px
Desktop: 1024px
Wide: 1440px
```

## Design Files Structure

```text
📁 Workflow Orchestrator
├── 📄 Cover
├── 📄 Design System
│   ├── Colors
│   ├── Typography
│   ├── Spacing
│   └── Icons
├── 📄 Components
│   ├── Buttons
│   ├── Inputs
│   ├── Cards
│   ├── Badges
│   └── Navigation
├── 📄 Pages
│   ├── Dashboard
│   ├── Workflow Editor
│   ├── Execution View
│   └── Agent Terminal
└── 📄 Prototypes
    └── Main Flow
```

---

## How to Use

1. Open Figma and create a new file
2. Press ⌘+K (Mac) or Ctrl+K (Windows) to open First Draft
3. Copy one of the prompts above
4. Paste and generate
5. Refine with follow-up prompts
6. Apply Auto Layout for responsiveness
7. Create components from repeated elements

---

## After Generation

Once designs are created in Figma, share the file URL with me and I can:

1. Use the Figma MCP to extract design context
2. Generate matching React components
3. Extract design tokens for the codebase
4. Ensure pixel-perfect implementation
