# Workflow Editor V2 - Implementation Plan

**Goal:** Transform the workflow editor into a container-based, drag-and-drop visual tool with MCP server integration.

## Tech Stack

**UI Framework:**

- React 18 with TypeScript
- Vite for build tooling

**Styling:**

- Tailwind CSS for utility styling
- [shadcn/ui](https://ui.shadcn.com/) for component library (MIT licensed, copy-paste components)
- styled-components (existing, being phased out where possible)

**Visual Components:**

- [React Flow](https://reactflow.dev/) for workflow canvas (already installed)
- [Lucide React](https://lucide.dev/) for icons (MIT licensed, 1400+ icons)

**State Management:**

- React Query (@tanstack/react-query) for server state
- React hooks for local state

**Why These Libraries:**

- **shadcn/ui**: MIT licensed, accessible, customizable, Tailwind-based
- **Lucide**: Open source alternative to FontAwesome, cleaner API, tree-shakeable
- **React Flow**: Industry standard for node-based UIs (used by workflow tools)

## Quality Gates (Every Phase)

Before proceeding to next phase:

- ✅ All existing tests pass
- ✅ ESLint: 0 errors, 0 warnings
- ✅ TypeScript compiles without errors
- ✅ Docker build succeeds
- ✅ User review/approval

## Phase 0: Setup Dependencies (30 minutes)

**Before starting parallel work, set up the UI libraries.**

**Tasks:**

1. Install shadcn/ui in apps/web

   ```bash
   cd apps/web
   npx shadcn@latest init
   ```

   - Choose style: "New York" or "Default"
   - Base color: Slate (neutral, professional)
   - CSS variables: Yes (for theming)

2. Install Lucide icons

   ```bash
   npm install lucide-react
   ```

3. Add initial shadcn/ui components

   ```bash
   npx shadcn@latest add button
   npx shadcn@latest add sidebar
   npx shadcn@latest add dialog
   npx shadcn@latest add dropdown-menu
   npx shadcn@latest add collapsible
   npx shadcn@latest add input
   npx shadcn@latest add label
   npx shadcn@latest add separator
   npx shadcn@latest add tooltip
   npx shadcn@latest add badge
   ```

4. Update tsconfig paths (shadcn/ui adds `@/components/*`)

**Deliverables:**

- shadcn/ui configured
- Components available in `apps/web/src/components/ui/`
- Lucide icons installed
- All dependencies working

**Quality Gates:**

- TypeScript compiles
- Can import and use shadcn/ui components
- Lucide icons can be imported

---

## Phase 1: Parallel Foundations (Week 1)

These workstreams can run **concurrently** using orchestrated sub-agents.

### Stream 1A: MCP Backend Integration

**Agent:** Backend Integration Specialist
**Duration:** 2-3 days
**Dependencies:** None

**Tasks:**

1. Add `/mcp/servers` endpoint to agent-runtime or api service
   - Execute `docker mcp server ls`
   - Parse output to JSON structure
   - Return server list with status (OAuth, secrets, enabled)

2. Add `/mcp/tools` endpoint
   - Execute `docker mcp tools ls`
   - Parse output to JSON
   - Group tools by server
   - Include tool descriptions

3. Add `/mcp/tools/:name` endpoint
   - Execute `docker mcp tools inspect <name>`
   - Return detailed tool schema

4. Error handling
   - Handle Docker MCP not installed
   - Handle no servers configured
   - Proper error responses

**Deliverables:**

```typescript
// apps/api/src/routes/mcp.ts (or agent-runtime)
GET /mcp/servers          -> { servers: MCPServer[] }
GET /mcp/tools            -> { tools: MCPTool[], byServer: Record<string, MCPTool[]> }
GET /mcp/tools/:name      -> { tool: MCPToolDetails }

interface MCPServer {
  name: string;
  description: string;
  oauth: boolean;
  secrets: boolean;
  config: boolean;
  enabled: boolean;
}

interface MCPTool {
  name: string;
  server: string;
  description: string;
}
```

**Quality Gates:**

- Unit tests for CLI parsing
- Integration tests for endpoints
- Error handling tests
- ESLint compliance

---

### Stream 1B: Container Node Components

**Agent:** React Flow Container Specialist
**Duration:** 2-3 days
**Dependencies:** Phase 0 (shadcn/ui + Lucide)

**Tasks:**

1. Research React Flow parent-child nodes
   - Study official examples
   - Understand `parentNode` and `extent: 'parent'`
   - Auto-layout algorithms

2. Create SequenceContainerNode component
   - Horizontal layout (flex-row)
   - Drop zone UI with dashed border and placeholder text
   - Use Lucide icons: `ArrowRight` for sequence direction
   - Auto-expand width as children added
   - Styled with Tailwind (green theme: `border-green-500`, `bg-green-50`)
   - Use shadcn/ui `Badge` for node count indicator

3. Create ParallelContainerNode component
   - Vertical layout (flex-col)
   - Drop zone UI with dashed border
   - Use Lucide icons: `GitBranch` for parallel branches
   - Auto-expand height as children added
   - Styled with Tailwind (purple theme: `border-purple-500`, `bg-purple-50`)
   - Use shadcn/ui `Badge` for node count indicator

4. Update node type registry
   - Add to `nodeTypes` in FlowCanvas
   - Update NodeToolbar with new container buttons
   - Use Lucide icons in toolbar: `Square` for sequence, `Layers` for parallel
   - Update createNode factory

5. Basic drag-into-container detection
   - Detect when dropping over container vs canvas
   - Set `parentNode` property on drop
   - Position child within parent bounds
   - Visual feedback with border highlight (use Tailwind ring utilities)

**Deliverables:**

```text
apps/web/src/components/nodes/
  ├─ SequenceContainerNode.tsx
  └─ ParallelContainerNode.tsx

apps/web/src/hooks/
  └─ useContainerDrop.ts (drag detection logic)
```

**Quality Gates:**

- Components render correctly
- Can add/remove children
- Containers resize appropriately
- No TypeScript errors
- ESLint compliance

---

### Stream 1C: Custom Edge System

**Agent:** Edge & Connection Specialist
**Duration:** 1-2 days
**Dependencies:** Phase 0 (shadcn/ui + Lucide)

**Tasks:**

1. Create custom edge components
   - `ToolAgentEdge` (styled differently than normal edges)
   - Color-coded by permission (green = free, orange/amber = requires permission)
   - Animated stroke for visual feedback (CSS animations)
   - Use Lucide icons on edge labels: `Lock` for permission required, `Unlock` for free

2. Edge validation logic
   - Only allow tool ↔ agent connections for ToolAgentEdge
   - Prevent tool → tool or agent → agent with this edge type
   - Show error toast using `sonner` (already installed) on invalid connection

3. Permission toggle on edges
   - Click edge to open permission dialog (shadcn/ui `Dialog`)
   - Use shadcn/ui `DropdownMenu` for quick toggle
   - Options: "Free to use" (green), "Requires permission" (amber)
   - Update edge data and re-render with new color
   - Add Lucide `ShieldCheck` icon for permission status

**Deliverables:**

```typescript
// apps/web/src/components/edges/ToolAgentEdge.tsx
interface ToolAgentEdgeData {
  requiresPermission: boolean;
  toolName?: string;
  serverName?: string;
}

// apps/web/src/components/edges/EdgePermissionToggle.tsx
// Click handler component for edges
```

**Quality Gates:**

- Edge validation works
- Permission toggle updates edge data
- Colors display correctly
- ESLint compliance

---

## Phase 1 Integration Checkpoint

**Before proceeding to Phase 2:**

1. Run full test suite: `npm run test`
2. Run linting: `npm run lint`
3. Build all services: `docker compose build`
4. Manual testing of each stream
5. User review of Phase 1 deliverables

---

## Phase 2: UI Integration (Week 2)

Phase 2 depends on Phase 1 completion. Can run in parallel.

### Stream 2A: MCP Tree View UI

**Agent:** Tree View & Sidebar Specialist
**Duration:** 2-3 days
**Dependencies:** Stream 1A (MCP Backend), Phase 0 (shadcn/ui + Lucide)

**Tasks:**

1. Create collapsible MCP section in NodeToolbar
   - Use shadcn/ui `Collapsible` component
   - Section header with `ChevronDown`/`ChevronRight` icons (Lucide)
   - Loading state with `Loader2` spinning icon (Lucide)
   - Empty state with `Database` icon and message ("No MCP servers configured")

2. Build tree view component
   - Server nodes (expandable) using shadcn/ui `Collapsible`
   - Tool nodes (children) with proper indentation
   - Icon badges using shadcn/ui `Badge`:
     - OAuth: `ShieldCheck` icon (Lucide) in blue
     - Secrets: `Key` icon (Lucide) in amber
     - Enabled/disabled: `CheckCircle2`/`XCircle` (Lucide)
   - Search/filter using shadcn/ui `Input` with `Search` icon (Lucide)

3. Implement drag sources
   - Drag server → add "Server Access" node
   - Drag tool → add "Tool" node
   - Custom drag preview with shadcn/ui `Badge` showing name
   - Use `GripVertical` icon (Lucide) to indicate draggable items

4. API integration
   - Fetch from `/mcp/servers` and `/mcp/tools`
   - Cache results with React Query
   - Refresh button (shadcn/ui `Button` + `RefreshCw` icon from Lucide)
   - Error state with `AlertCircle` icon (Lucide)

**Deliverables:**

```text
apps/web/src/components/editor/
  ├─ MCPTreeView.tsx
  ├─ MCPServerNode.tsx
  └─ MCPToolNode.tsx

apps/web/src/hooks/
  └─ useMCPServers.ts (React Query hook)
```

**Quality Gates:**

- Tree renders correctly
- Drag works from tree to canvas
- Loading/error states display
- ESLint compliance

---

### Stream 2B: Container Drag-Drop Logic

**Agent:** Container Interaction Specialist
**Duration:** 2 days
**Dependencies:** Stream 1B (Container Components)

**Tasks:**

1. Enhance drag detection
   - Detect when hovering over container
   - Visual feedback (container border highlight)
   - Drop zone indicator inside container

2. Auto-positioning within containers
   - Sequence: position horizontally with spacing
   - Parallel: position vertically with spacing
   - Prevent overlap

3. Reordering within containers
   - Drag child to new position in sequence/parallel
   - Update z-index and position
   - Smooth animations

4. Nested containers
   - Allow containers within containers
   - Proper parent chain tracking
   - DSL generation for nested structures

**Deliverables:**

```typescript
// apps/web/src/hooks/useContainerDrop.ts (enhanced)
// Auto-layout algorithms
// Reordering logic
```

**Quality Gates:**

- Can drag into containers
- Auto-positioning works
- Reordering works smoothly
- Nested containers supported
- ESLint compliance

---

### Stream 2C: Properties Panel

**Agent:** Properties Panel Specialist
**Duration:** 2 days
**Dependencies:** Phase 0 (shadcn/ui + Lucide)

**Tasks:**

1. Create properties panel component
   - Right sidebar using shadcn/ui `Sidebar` component (collapsible)
   - Collapse toggle with `PanelRightClose`/`PanelRightOpen` icons (Lucide)
   - Shows selected node properties
   - Use shadcn/ui `Separator` between property groups
   - Empty state with `FileQuestion` icon when nothing selected

2. Node-specific property editors
   - Agent properties:
     - Name: shadcn/ui `Input` with `Label`
     - Prompt: shadcn/ui `Textarea` or `Dialog` for full editor
     - Model: shadcn/ui `Select` dropdown
     - Timeout: shadcn/ui `Input` with number validation
     - Icons: `Bot` for agent, `Clock` for timeout
   - Tool properties:
     - Name: shadcn/ui `Input` + `Label`
     - Description: shadcn/ui `Textarea`
     - Server: shadcn/ui `Badge` (read-only, shows server name)
     - Icons: `Wrench` for tool
   - Container properties:
     - Name: shadcn/ui `Input`
     - Order controls: shadcn/ui `Button` with `ArrowUp`/`ArrowDown` icons
     - Child count: shadcn/ui `Badge`
     - Icons: `FolderTree` for container

3. Replace modals with properties panel where possible
   - Agent name/timeout → properties panel (inline editing)
   - Tool name/description → properties panel (inline editing)
   - Keep shadcn/ui `Dialog` only for complex prompt editing
   - Use `Edit3` icon (Lucide) to open full editor dialog

**Deliverables:**

```text
apps/web/src/components/editor/
  ├─ PropertiesPanel.tsx
  ├─ AgentProperties.tsx
  ├─ ToolProperties.tsx
  └─ ContainerProperties.tsx
```

**Quality Gates:**

- Properties panel displays correctly
- Can edit properties inline
- Changes reflect in nodes
- ESLint compliance

---

## Phase 2 Integration Checkpoint

**Before proceeding to Phase 3:**

1. Full test suite passes
2. ESLint 0 errors/warnings
3. Build succeeds
4. Integration test: MCP tree → canvas → properties panel
5. User review

---

## Phase 3: Visual Polish (Week 3)

### Stream 3A: Inline Editing

**Agent:** Inline Editing Specialist
**Duration:** 1-2 days
**Dependencies:** Phase 2

**Tasks:**

1. Double-click node to edit name
2. Click edge label to edit
3. contentEditable with proper focus/blur handling
4. Validation and error states

**Quality Gates:**

- Inline editing works
- Proper blur/save behavior
- ESLint compliance

---

### Stream 3B: Permission Visualization

**Agent:** Visual Feedback Specialist
**Duration:** 1 day
**Dependencies:** Phase 2

**Tasks:**

1. Tool-agent edge color coding
   - Green: free to use
   - Orange/red: requires permission
2. Edge labels showing permission status
3. Hover tooltips with details

**Quality Gates:**

- Colors display correctly
- Tooltips work
- ESLint compliance

---

### Stream 3C: Context Menus & Shortcuts

**Agent:** UX Enhancement Specialist
**Duration:** 1-2 days
**Dependencies:** Phase 2, Phase 0 (shadcn/ui + Lucide)

**Tasks:**

1. Right-click context menus using shadcn/ui `DropdownMenu`
   - Delete node: `Trash2` icon (Lucide) + "Delete" label + `⌫` shortcut hint
   - Duplicate node: `Copy` icon (Lucide) + "Duplicate" + `⌘D` hint
   - Copy: `Clipboard` icon (Lucide) + "Copy" + `⌘C` hint
   - Paste: `ClipboardPaste` icon (Lucide) + "Paste" + `⌘V` hint
   - Use `DropdownMenuSeparator` between action groups
   - Add `DropdownMenuShortcut` for keyboard hints

2. Keyboard shortcuts
   - Del/Backspace to delete
   - Cmd+D (⌘D) to duplicate
   - Cmd+C/V (⌘C/⌘V) for copy/paste
   - Cmd+Z/Shift+Cmd+Z for undo/redo (if implementing history)

3. Visual feedback
   - Use `sonner` toast to confirm actions ("Node duplicated", "Copied to clipboard")
   - Icons in toasts using Lucide: `CheckCircle2` for success, `AlertCircle` for errors

**Quality Gates:**

- Context menus work
- Shortcuts function correctly
- ESLint compliance

---

## Phase 3 Integration Checkpoint

**Before proceeding to Phase 4:**

1. Full test suite
2. ESLint clean
3. Manual UX testing
4. User review

---

## Phase 4: DSL Generation & Testing (Week 4)

> **Note:** Serial work - must be done in order

### Step 4.1: Update DSL Generation

**Agent:** DSL Architect
**Duration:** 1-2 days

**Tasks:**

1. Update `nodesToDsl()` for containers
   - Nested task structures
   - Sequence/Parallel with children
   - Proper parent-child relationships

2. Add MCP server/tool references to DSL

   ```yaml
   mcp_servers:
     - name: github-official
       tools: [create_branch, list_issues]
       permission: free
     - name: notion
       tools: [API-post-search]
       permission: required

   tasks:
     - name: analyze-code
       type: agent
       mcp_servers: [github-official]
       prompt: '...'
   ```

3. Validation
   - Ensure DSL is valid YAML/JSON
   - Required fields present
   - Tool references valid

**Quality Gates:**

- DSL generation works for all node types
- Containers properly nested
- MCP servers included
- Validation passes
- ESLint compliance

---

### Step 4.2: Integration Tests

**Agent:** Testing Specialist
**Duration:** 1-2 days
**Dependencies:** Step 4.1

**Tasks:**

1. E2E test: Create workflow with containers
2. E2E test: Drag MCP tools into workflow
3. E2E test: Set permissions and generate DSL
4. API integration tests
5. Component integration tests

**Quality Gates:**

- All tests pass
- Coverage > 70%
- ESLint compliance

---

### Step 4.3: Quality Assurance

**Agent:** QA Specialist
**Duration:** 1 day
**Dependencies:** Step 4.2

**Tasks:**

1. Run full test suite
2. Run ESLint on all changed files
3. Check for circular dependencies
4. Dead code analysis
5. Manual testing checklist
6. Performance review (bundle size, render performance)

**Quality Gates:**

- ✅ `npm run test` passes
- ✅ `npm run lint` - 0 errors, 0 warnings
- ✅ `npm run build` succeeds
- ✅ No circular dependencies
- ✅ Bundle size acceptable
- ✅ Manual testing checklist complete

---

### Step 4.4: Documentation

**Agent:** Documentation Specialist
**Duration:** 0.5 day
**Dependencies:** Step 4.3

**Tasks:**

1. Update README with new features
2. Add screenshots of new UI
3. Document MCP integration setup
4. Update API documentation

---

## Parallel Execution Strategy

### Week 1: Launch 3 Agents in Parallel

```bash
Agent A: Stream 1A (MCP Backend)
Agent B: Stream 1B (Container Components)
Agent C: Stream 1C (Custom Edges)
```

### Week 2: Launch 3 Agents in Parallel (after Phase 1 checkpoint)

```bash
Agent A: Stream 2A (MCP Tree View)
Agent B: Stream 2B (Container Drag-Drop)
Agent C: Stream 2C (Properties Panel)
```

### Week 3: Launch 3 Agents in Parallel (after Phase 2 checkpoint)

```bash
Agent A: Stream 3A (Inline Editing)
Agent B: Stream 3B (Permission Visualization)
Agent C: Stream 3C (Context Menus)
```

### Week 4: Sequential Work

```bash
Agent A: Step 4.1 (DSL Generation)
→ Agent B: Step 4.2 (Integration Tests)
→ Agent C: Step 4.3 (Quality Assurance)
→ Agent D: Step 4.4 (Documentation)
```

---

## Orchestration Checklist

**Phase 0 (Setup):**

- [ ] Install shadcn/ui (`npx shadcn@latest init`)
- [ ] Install Lucide icons (`npm install lucide-react`)
- [ ] Add shadcn/ui components (button, sidebar, dialog, etc.)
- [ ] Verify TypeScript compiles
- [ ] Verify can import shadcn/ui components and Lucide icons

**Phase 1:**

- [ ] Launch Stream 1A agent (MCP Backend)
- [ ] Launch Stream 1B agent (Container Components)
- [ ] Launch Stream 1C agent (Custom Edges)
- [ ] Wait for all 3 agents to complete
- [ ] Run Phase 1 integration checkpoint
- [ ] Get user approval

**Phase 2:**

- [ ] Launch Stream 2A agent (MCP Tree View)
- [ ] Launch Stream 2B agent (Container Drag-Drop)
- [ ] Launch Stream 2C agent (Properties Panel)
- [ ] Wait for all 3 agents to complete
- [ ] Run Phase 2 integration checkpoint
- [ ] Get user approval

**Phase 3:**

- [ ] Launch Stream 3A agent (Inline Editing)
- [ ] Launch Stream 3B agent (Permission Visualization)
- [ ] Launch Stream 3C agent (Context Menus)
- [ ] Wait for all 3 agents to complete
- [ ] Run Phase 3 integration checkpoint
- [ ] Get user approval

**Phase 4:**

- [ ] Launch Step 4.1 agent (DSL)
- [ ] Wait for completion
- [ ] Launch Step 4.2 agent (Tests)
- [ ] Wait for completion
- [ ] Launch Step 4.3 agent (QA)
- [ ] Wait for completion
- [ ] Launch Step 4.4 agent (Docs)
- [ ] Final review

---

## Success Criteria

**Phase 1 Complete:**

- ✅ MCP servers can be fetched via API
- ✅ Container nodes can be added to canvas
- ✅ Custom edges render with colors

**Phase 2 Complete:**

- ✅ Can drag MCP tools from tree to canvas
- ✅ Can drag nodes into containers
- ✅ Properties panel shows/edits node properties

**Phase 3 Complete:**

- ✅ Inline editing works
- ✅ Permission colors display correctly
- ✅ Context menus functional

**Phase 4 Complete:**

- ✅ DSL generates correctly with containers and MCP
- ✅ All tests pass
- ✅ ESLint clean
- ✅ Documentation updated

---

## Risk Mitigation

**Risk:** Parallel agents introduce merge conflicts
**Mitigation:** Each stream works on isolated files. Stream 1A touches backend, 1B touches components, 1C touches edges.

**Risk:** Integration issues between phases
**Mitigation:** Integration checkpoints after each phase with manual testing.

**Risk:** Breaking changes during refactoring
**Mitigation:** Run full test suite + ESLint before each checkpoint.

**Risk:** Docker MCP not available in CI
**Mitigation:** Mock MCP responses in tests, document setup requirements.

---

## Estimated Timeline

- **Phase 1:** 3 days (parallel)
- **Phase 2:** 3 days (parallel, depends on Phase 1)
- **Phase 3:** 2 days (parallel, depends on Phase 2)
- **Phase 4:** 2-3 days (sequential, depends on Phase 3)

**Total:** ~10-11 days with parallelization
**Total without parallelization:** ~20-25 days

**Parallel execution saves ~50% time.**

---

## Component & Icon Reference

### Core Libraries

| Library          | Purpose              | License | Documentation                               |
| ---------------- | -------------------- | ------- | ------------------------------------------- |
| **shadcn/ui**    | UI component library | MIT     | [ui.shadcn.com](https://ui.shadcn.com/)     |
| **Lucide React** | Icon library         | MIT     | [lucide.dev](https://lucide.dev/)           |
| **React Flow**   | Workflow canvas      | MIT     | [reactflow.dev](https://reactflow.dev/)     |
| **Tailwind CSS** | Utility styling      | MIT     | [tailwindcss.com](https://tailwindcss.com/) |

### shadcn/ui Components Used

**Layout & Navigation:**

- `Sidebar` - Main navigation and properties panel
- `Separator` - Visual dividers
- `Collapsible` - Expandable sections (MCP tree, properties)

**Form Controls:**

- `Input` - Text inputs (name, timeout, etc.)
- `Label` - Form labels
- `Textarea` - Multi-line text (prompts, descriptions)
- `Select` - Dropdowns (model selection)
- `Button` - Actions and triggers

**Feedback & Overlays:**

- `Dialog` - Modal dialogs (complex editing)
- `DropdownMenu` - Context menus
- `Tooltip` - Hover hints
- `Badge` - Status indicators, counts, labels

### Lucide Icons Used

**General:**

- `ChevronDown`, `ChevronRight` - Expand/collapse indicators
- `Search` - Search input
- `RefreshCw` - Refresh button
- `Loader2` - Loading spinner

**Actions:**

- `Edit3` - Edit action
- `Trash2` - Delete
- `Copy` - Duplicate/copy
- `Clipboard`, `ClipboardPaste` - Copy/paste

**Status & Info:**

- `CheckCircle2`, `XCircle` - Success/error states
- `AlertCircle` - Warnings
- `ShieldCheck` - OAuth/security
- `Key` - Secrets/credentials
- `Lock`, `Unlock` - Permission status

**Navigation & Layout:**

- `PanelRightClose`, `PanelRightOpen` - Sidebar toggle
- `ArrowUp`, `ArrowDown` - Reordering
- `ArrowRight` - Sequence direction
- `GripVertical` - Drag handle

**Node Types:**

- `Bot` - Agent nodes
- `Wrench` - Tool nodes
- `Database` - MCP servers
- `GitBranch` - Parallel containers
- `FolderTree` - Container nodes
- `FileQuestion` - Empty states
- `Square`, `Layers` - Container toolbar icons

### Reference Implementations

**Workflow Editors with Similar Stack:**

- [React Flow Workflow Editor Template](https://reactflow.dev/ui/templates/workflow-editor) - Official paid template
- [shadcn-next-workflows](https://github.com/nobruf/shadcn-next-workflows) - Open source example (MIT)
- [React Flow AI Workflow Editor](https://reactflow.dev/ui/templates/ai-workflow-editor) - AI-focused template

**Design Patterns:**

- [shadcn/ui Examples](https://ui.shadcn.com/examples) - Official examples
- [React Flow Examples](https://reactflow.dev/examples) - Canvas patterns
- [Lucide Icon Search](https://lucide.dev/icons/) - Browse all icons

---

## Migration Notes (Phase Out styled-components)

Where feasible, prefer Tailwind + shadcn/ui over styled-components:

**Before (styled-components):**

```tsx
const StyledNode = styled.div`
  background: green;
  border: 1px solid darkgreen;
  padding: 1rem;
`;
```

**After (Tailwind):**

```tsx
<div className="bg-green-50 border border-green-500 p-4 rounded-lg">{/* content */}</div>
```

**When to keep styled-components:**

- Complex React Flow custom nodes with dynamic styling
- Third-party components that expect styled-components
- Don't migrate existing working code unless touching it

**Goal:** New components use Tailwind + shadcn/ui, migrate old components opportunistically.
