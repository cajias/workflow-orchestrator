# Quick Figma Prompts

Copy and paste these directly into Figma First Draft (⌘+K)

---

## 1. Dashboard (paste this first)

```text
Professional SaaS dashboard for "Workflow Orchestrator" - an AI agent workflow management tool.

Light gray background. Two-column layout.

Left column: "Workflows" white card with list of workflow items showing name, description, and last
updated date. Blue "New Workflow" button in header.

Right column: "Recent Executions" white card with list of execution items showing workflow name,
start time, and colored status badge (green=completed, blue=running, red=failed).

Modern, clean design with Inter font. Blue (#2563EB) as primary accent color.
```

---

## 2. Workflow Editor (paste this second)

```text
Visual node-based workflow editor like Figma or Miro.

Top bar: workflow name input (large, no border), description input below, buttons on right: "Show
JSON" outline, "Run" green, "Save" blue, "Close" outline.

Left sidebar 240px: "Add Nodes" title, vertical stack of colored buttons: blue "Agent Task", green
"Sequence", purple "Parallel", amber "Conditional".

Main canvas: dotted grid background, sample connected nodes with curved connector lines, minimap in
corner, zoom controls.

Nodes are 200px wide cards with colored header bar matching their type, white body, connection
handles on sides.
```

---

## 3. Execution Details (paste this third)

```text
Execution monitoring page for a workflow run.

Header: workflow name as title, "Execution Details" subtitle, "Cancel" red button and "Back"
outline button on right.

White card below with: status section showing large colored badge, info grid with Execution ID and
Workflow ID in monospace, Started At and Completed At timestamps.

Conditional sections: red error panel with error message, Input/Output JSON code blocks, blue "in
progress" indicator with spinner.

Clean and minimal, focused on information display.
```

---

## 4. Agent Terminal (paste this fourth)

```text
Split-screen AI agent terminal interface.

Left 60%: Black terminal (#1E1E1E) with green monospace text showing agent logs and output. Input
field at bottom with ">" prompt.

Right 40%: White panel with "Agent Status" header, connection indicator (green dot), model name
badge, token usage progress bar, current task description, list of recent tool calls.

Bottom bar: Pause, Stop (red), Clear buttons and session timer.

Developer tool aesthetic, like VS Code terminal.
```

---

## 5. Component Library (paste this last)

```text
UI component library sheet for workflow orchestrator app.

Sections for:
- Buttons: Primary blue, Secondary gray outline, Success green, Danger red, Ghost - all with hover
  states, 3 sizes
- Form inputs: Text field with label, focus/error/disabled states
- Cards: White with shadow, optional colored header
- Status badges: Completed green, Running blue, Failed red, Pending yellow, Cancelled gray
- Navigation: Top nav bar with logo and user menu
- Modals: Centered dialog with backdrop

Inter font, Blue (#2563EB) primary, Gray (#6B7280) secondary, 8px border radius.
```

---

## Tips

1. Generate each page separately for best results
2. After generating, select all and apply Auto Layout
3. Create components from repeated elements
4. Use "Make it more..." prompts to refine (e.g., "Make it more minimal")
5. Share the Figma URL with me to extract and generate matching code
