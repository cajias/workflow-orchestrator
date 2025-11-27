# Mermaid Diagrams for Notion

This directory contains **Mermaid versions** of all architecture diagrams, optimized for native rendering in Notion.

## 📋 Available Diagrams

| #   | Diagram                                                   | Type      | Notion-Ready | Complexity |
| --- | --------------------------------------------------------- | --------- | ------------ | ---------- |
| 01  | [System Context](01-system-context.mmd)                   | Flowchart | ✅           | Low        |
| 02  | [Container Architecture](02-container-architecture.mmd)   | Flowchart | ✅           | Medium     |
| 04  | [Task Execution Sequence](04-sequence-task-execution.mmd) | Sequence  | ✅           | High       |
| 05  | [Multi-Agent Coordination](05-sequence-multi-agent.mmd)   | Sequence  | ✅           | Medium     |
| 06  | [Workflow State Machine](06-state-workflow.mmd)           | State     | ✅           | High       |
| 07  | [Development Deployment](07-deployment-development.mmd)   | Flowchart | ✅           | Medium     |
| 08  | [Production Deployment](08-deployment-production.mmd)     | Flowchart | ✅           | High       |
| 09  | [Class Diagram](09-class-diagram.mmd)                     | Class     | ✅           | Very High  |
| 10  | [Activity Diagram](10-activity-diagram.mmd)               | Flowchart | ✅           | High       |

**Note**: Component Diagram (03) is not included - Mermaid doesn't have native component diagram support. Use Container Architecture (02) instead, which shows similar information.

---

## 🚀 Using in Notion

### Step-by-Step Guide

1. **Create a code block in Notion**
   - Type `/code` or press `Cmd/Ctrl + E`
   - Press Enter to create the code block

2. **Change language to Mermaid**
   - Click the language selector (default shows "Plain Text")
   - Select "Mermaid" from the dropdown

3. **Copy diagram code**
   - Open any `.mmd` file in this directory
   - Copy the entire contents (including the `%%` comments)

4. **Paste into Notion**
   - Paste the code into the Mermaid code block
   - Notion will automatically render the diagram

5. **Choose display mode**
   - Click the three dots `⋯` in the code block
   - Select: **Code** (edit mode), **Preview** (diagram only), or **Split** (both)

### Example

```mermaid
graph LR
    A[Start] --> B{Decision}
    B -->|Yes| C[Action 1]
    B -->|No| D[Action 2]
```

---

## 📊 Diagram Comparison: PlantUML vs Mermaid

| Feature                 | PlantUML | Mermaid | Notes                         |
| ----------------------- | -------- | ------- | ----------------------------- |
| **Sequence Diagrams**   | ✅       | ✅      | Fully supported               |
| **State Diagrams**      | ✅       | ✅      | Fully supported               |
| **Class Diagrams**      | ✅       | ✅      | Fully supported               |
| **Flowcharts**          | ⚠️       | ✅      | Mermaid better for flowcharts |
| **Component Diagrams**  | ✅       | ❌      | Use flowcharts instead        |
| **Deployment Diagrams** | ✅       | ⚠️      | Use flowcharts with subgraphs |
| **C4 Model**            | ✅       | ⚠️      | Use flowcharts with styling   |
| **Notion Support**      | ❌       | ✅      | Mermaid native in Notion      |
| **GitHub Support**      | ⚠️       | ✅      | Mermaid native in GitHub      |

---

## 🎨 Mermaid Features Used

### Diagrams Use These Mermaid Capabilities

1. **Flowcharts** (`graph TB/LR`)
   - Used for: System Context, Container Architecture, Deployment diagrams
   - Features: Subgraphs, styling, icons (emoji)

2. **Sequence Diagrams** (`sequenceDiagram`)
   - Used for: Task Execution, Multi-Agent flows
   - Features: Participants, loops, alt/else, notes

3. **State Diagrams** (`stateDiagram-v2`)
   - Used for: Workflow State Machine
   - Features: States, transitions, choice points, notes

4. **Class Diagrams** (`classDiagram`)
   - Used for: Domain models and components
   - Features: Classes, relationships, methods, inheritance

---

## 🔄 Differences from PlantUML

### What Changed

1. **Component Diagram (03) - Not Included**
   - Reason: Mermaid doesn't support component diagrams
   - Alternative: Use Container Architecture (02) which shows similar information
   - For detailed components, refer to Class Diagram (09)

2. **Deployment Diagrams - Simplified**
   - PlantUML: Used `node`, `component`, `database` keywords
   - Mermaid: Uses flowcharts with subgraphs and emoji icons
   - Result: More visual, less formal notation

3. **C4 Model Diagrams - Adapted**
   - PlantUML: C4-PlantUML extension with special syntax
   - Mermaid: Standard flowcharts with careful organization
   - Result: Same information, different presentation

4. **Styling**
   - PlantUML: `skinparam`, custom colors
   - Mermaid: `classDef` and emoji icons
   - Result: Colorful, modern appearance

### What's the Same

✅ **All information preserved** - No data loss
✅ **Same structure** - Logical organization maintained
✅ **Same relationships** - All connections shown
✅ **Same complexity** - Detail level unchanged

---

## 💡 Tips for Best Results in Notion

### 1. Use Preview Mode

For presentations and reviews, use **Preview** mode to show only the diagram.

### 2. Use Split Mode

For editing and understanding, use **Split** mode to see code and diagram side-by-side.

### 3. Add Descriptions

Add a text block above each diagram explaining what it shows:

```
### System Context Diagram
This shows the external view of the Workflow Orchestrator...

[Mermaid code block here]
```

### 4. Link Between Diagrams

Use Notion's linking to connect related diagrams:

```
See also: [[Container Architecture]] for internal details
```

### 5. Use Toggles for Complexity

Put complex diagrams in toggle blocks to avoid overwhelming the page:

```
▶ Detailed Class Diagram
    [Mermaid code block]
```

---

## 🎯 Recommended Reading Order

### For Notion Documentation

1. **Start Simple**
   - 01-system-context.mmd
   - 04-sequence-task-execution.mmd (just read the flow)

2. **Add Details**
   - 02-container-architecture.mmd
   - 06-state-workflow.mmd

3. **Deep Dive** (optional, for technical pages)
   - 09-class-diagram.mmd
   - 08-deployment-production.mmd

### For Different Audiences

**Executive Summary Page**:

- 01-system-context.mmd only

**Architecture Overview Page**:

- 01-system-context.mmd
- 02-container-architecture.mmd
- 08-deployment-production.mmd

**Developer Documentation Page**:

- 02-container-architecture.mmd
- 04-sequence-task-execution.mmd
- 09-class-diagram.mmd

**Operations Runbook**:

- 07-deployment-development.mmd (for local setup)
- 08-deployment-production.mmd (for production)
- 06-state-workflow.mmd (for troubleshooting)

---

## 📝 Editing Guidelines

### Making Changes

1. **Edit in VS Code**
   - Install "Markdown Preview Mermaid Support" extension
   - Live preview while editing
   - Better syntax highlighting

2. **Test Before Publishing**
   - Use [Mermaid Live Editor](https://mermaid.live)
   - Paste code and verify rendering
   - Make adjustments

3. **Update in Notion**
   - Copy updated code
   - Replace in Notion code block
   - Verify rendering in Notion

### Common Pitfalls

❌ **Don't** use special characters in node labels without quotes
✅ **Do** use quotes: `A["Label with: special, characters"]`

❌ **Don't** make node IDs too complex
✅ **Do** use simple IDs: `API1`, `Worker2`

❌ **Don't** create too many nested subgraphs (max 3 levels)
✅ **Do** break into multiple diagrams if needed

---

## 🔗 Resources

### Mermaid Documentation

- **Official Docs**: <https://mermaid.js.org/>
- **Live Editor**: <https://mermaid.live>
- **Syntax Guide**: <https://mermaid.js.org/intro/syntax-reference.html>

### Notion Specific

- **Mermaid in Notion Guide**: <https://www.notion.so/help/mermaid-diagrams>
- **Red Gregory Tutorial**: <https://www.redgregory.com/notion/2022/1/17/how-to-get-started-with-mermaid-in-notion>

### Examples

- **GitHub Mermaid**: <https://github.blog/2022-02-14-include-diagrams-markdown-files-mermaid/>
- **Mermaid Gallery**: <https://mermaid.js.org/ecosystem/tutorials.html>

---

## ✅ Checklist: Adding Diagrams to Notion

- [ ] Create Notion page for architecture documentation
- [ ] Add "Architecture Diagrams" section
- [ ] For each diagram:
  - [ ] Create heading (e.g., "### System Context")
  - [ ] Add brief description
  - [ ] Create code block (`/code`)
  - [ ] Change language to Mermaid
  - [ ] Copy `.mmd` file contents
  - [ ] Paste into code block
  - [ ] Set display mode to "Preview" or "Split"
  - [ ] Verify rendering
- [ ] Link diagrams together
- [ ] Add to table of contents
- [ ] Share with team for feedback

---

## 🚀 Quick Start

Copy this into Notion to get started:

```markdown
# Workflow Orchestrator Architecture

## System Overview

Our platform orchestrates autonomous AI agents to execute coding tasks.

### System Context Diagram

[Create code block, set to Mermaid, paste 01-system-context.mmd]

### How It Works

[Create code block, set to Mermaid, paste 04-sequence-task-execution.mmd]

## Technical Architecture

### Container Architecture

[Create code block, set to Mermaid, paste 02-container-architecture.mmd]

---

**Note**: All diagrams are live and editable. To update, edit the code block.
```

---

**Created**: November 2025
**Format**: Mermaid.js
**Status**: Ready for Notion ✅
**Total Diagrams**: 9 (Component diagram omitted - use Container Architecture instead)
