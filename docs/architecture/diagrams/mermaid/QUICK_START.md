# Quick Start: Using Mermaid Diagrams in Notion

Get your architecture diagrams into Notion in **5 minutes**.

## 🚀 Step-by-Step Guide

### Step 1: Open Notion and Create a Code Block

1. Navigate to your Notion page
2. Type `/code` or press `Cmd/Ctrl + E`
3. Press Enter to create a code block

### Step 2: Change Language to Mermaid

1. Click where it says "Plain Text" (language selector)
2. Scroll down and select **"Mermaid"**
3. The code block is now ready for Mermaid syntax

### Step 3: Copy a Diagram

**Option A: Start with System Context** (recommended first diagram)

1. Open [01-system-context.mmd](./01-system-context.mmd)
2. Copy the entire file contents (⌘+A, ⌘+C or Ctrl+A, Ctrl+C)

**Option B: Choose any diagram**

Pick from available diagrams:

- [01-system-context.mmd](./01-system-context.mmd) - Big picture view
- [02-container-architecture.mmd](./02-container-architecture.mmd) - Three-layer architecture
- [04-sequence-task-execution.mmd](./04-sequence-task-execution.mmd) - How tasks flow
- [06-state-workflow.mmd](./06-state-workflow.mmd) - Workflow states
- [09-class-diagram.mmd](./09-class-diagram.mmd) - Code structure

### Step 4: Paste into Notion

1. Click inside the Mermaid code block
2. Paste the diagram code (⌘+V or Ctrl+V)
3. Notion automatically renders the diagram! ✨

### Step 5: Choose Display Mode

Click the `⋯` (three dots) in the top-right of the code block:

- **Code** - Show only the code (for editing)
- **Preview** - Show only the diagram (for presentations)
- **Split** - Show both side-by-side (for understanding)

**Recommendation**: Use **Preview** mode for clean documentation

---

## 📝 Example: Creating Your First Page

### Copy This Template Into Notion

```
# Workflow Orchestrator Architecture

## Overview

The Workflow Orchestrator platform coordinates autonomous AI agents to execute coding tasks triggered by GitHub issues.

---

## System Context

This diagram shows the big picture - who uses the system and what external services it integrates with.

[Create code block → Select Mermaid → Paste 01-system-context.mmd → Set to Preview]

**Key Components:**
- 👤 Developers create GitHub issues labeled "agent-task"
- ⚙️ Workflow Orchestrator coordinates everything
- 🤖 Claude API powers the AI agents
- 📦 GitHub hosts the code repositories

---

## How It Works

Complete flow from issue creation to code changes applied:

[Create code block → Select Mermaid → Paste 04-sequence-task-execution.mmd → Set to Preview]

**Process:**
1. GitHub issue created with "agent-task" label
2. Webhook triggers workflow
3. Agent executes with Claude API
4. Human approves proposed changes
5. Changes applied via pull request

---

## Technical Architecture

Our three-layer architecture:

[Create code block → Select Mermaid → Paste 02-container-architecture.mmd → Set to Preview]

**Layers:**
- **Task Management**: GitHub integration, webhook handling
- **Runtime/Agent**: Temporal workflows, Claude agent execution
- **MCP Tools**: Tool discovery and execution

---

## Production Deployment

Kubernetes architecture with autoscaling:

[Create code block → Select Mermaid → Paste 08-deployment-production.mmd → Set to Preview]

**Infrastructure:**
- ☁️ Temporal Cloud (managed orchestration)
- ☸️ Kubernetes cluster
- 📊 KEDA autoscaling (2-20 worker pods)
- 💾 PostgreSQL RDS + Redis ElastiCache

---

**Last Updated:** [Today's Date]
**Source:** GitHub repository
**Diagrams:** Editable Mermaid (just edit the code blocks!)
```

---

## 🎨 Tips for Better Notion Pages

### 1. Add Descriptions Before Diagrams

Good practice:

```
## System Context Diagram

This shows the external view of the platform...

[Mermaid diagram here]

### Key Takeaways
- Platform integrates with 4 external systems
- Developers are the primary users
```

### 2. Use Toggles for Complex Diagrams

For detailed diagrams, use toggles to keep page clean:

```
▶ Detailed Class Diagram (Click to expand)
    [Mermaid diagram here]
```

### 3. Link Between Pages

Create separate pages for different audiences:

- **Overview Page** → System Context + Task Execution
- **Technical Architecture** → Container + Class diagrams
- **Operations Guide** → Deployment diagrams + State machine

### 4. Use Callouts

Highlight important information:

```
💡 **Note**: This diagram is editable. Click "Split" mode to see the code.
```

### 5. Add Table of Contents

For long pages, add a table of contents:

```
**On This Page:**
- [System Overview](#system-overview)
- [How It Works](#how-it-works)
- [Technical Details](#technical-details)
- [Deployment](#deployment)
```

---

## 🔧 Troubleshooting

### Diagram Not Rendering

**Problem**: Code block shows code but no diagram

**Solutions**:

1. Verify language is set to "Mermaid" (not "Plain Text")
2. Check for syntax errors (copy to <https://mermaid.live> to validate)
3. Refresh the Notion page (Cmd+R or Ctrl+R)
4. Try pasting in a new code block

### Diagram Looks Wrong

**Problem**: Diagram renders but looks incorrect

**Solutions**:

1. Ensure you copied the entire file (including `%%` comments)
2. Check for missing/extra characters
3. Verify line breaks are preserved
4. Try the diagram in <https://mermaid.live> first

### Performance Issues

**Problem**: Diagram takes long to render or Notion slows down

**Solutions**:

1. Use simpler diagrams on overview pages
2. Put complex diagrams in toggle blocks
3. Break very large diagrams into smaller sections
4. Consider using Preview mode (faster than Split)

### Can't Edit Code

**Problem**: Code block is locked or won't edit

**Solutions**:

1. Click inside the code block first
2. Change from Preview to Code or Split mode
3. Ensure you have edit permissions on the page

---

## 📚 Which Diagrams for Which Audience?

### For Executives / Stakeholders

**Use 2-3 simple diagrams**:

1. System Context (01) - What it does
2. Task Execution Sequence (04) - How it works
3. Production Deployment (08) - What it costs

### For Product Managers

**Use 4-5 diagrams**:

1. System Context (01)
2. Container Architecture (02)
3. Task Execution Sequence (04)
4. Workflow State Machine (06)
5. Production Deployment (08)

### For Developers

**Use 6-7 technical diagrams**:

1. Container Architecture (02)
2. Task Execution Sequence (04)
3. Multi-Agent Coordination (05)
4. Workflow State Machine (06)
5. Class Diagram (09)
6. Activity Diagram (10)
7. Development Deployment (07)

### For DevOps/SRE

**Use 3 operational diagrams**:

1. Container Architecture (02)
2. Development Deployment (07)
3. Production Deployment (08)

---

## ⚡ Pro Tips

### 1. Create a Master Diagram Page

Create one central page with all diagrams, then link to it:

```
📐 See full [Architecture Diagrams](link-to-diagrams-page)
```

### 2. Use Inline Mentions

Reference diagrams in your docs:

```
As shown in the @System Context Diagram, we integrate with...
```

### 3. Create Diagram Templates

Save code blocks as templates for:

- System overviews
- Process flows
- Architecture decisions

### 4. Version Your Diagrams

Add dates/versions to track changes:

```
## System Context
**Version:** 1.0
**Last Updated:** Nov 2025

[Diagram here]
```

### 5. Export for Presentations

Use Notion's PDF export to create presentation decks with diagrams

---

## 🎯 Success Checklist

- [ ] Created Notion page for architecture
- [ ] Pasted first diagram (System Context)
- [ ] Set display mode to Preview
- [ ] Added description above diagram
- [ ] Tested that diagram renders correctly
- [ ] Added 2-3 more diagrams
- [ ] Organized with headings
- [ ] Added table of contents
- [ ] Shared with team
- [ ] Got feedback

---

## 🚨 Common Mistakes to Avoid

❌ **Don't** paste into a regular text block (use code block)
❌ **Don't** forget to select "Mermaid" language
❌ **Don't** edit while in Preview mode (switch to Split/Code)
❌ **Don't** copy partial diagrams (copy entire file)
❌ **Don't** nest code blocks inside toggles (Notion bug)

✅ **Do** use code blocks with Mermaid language
✅ **Do** test diagrams in mermaid.live first
✅ **Do** add descriptions and context
✅ **Do** use Preview mode for final view
✅ **Do** organize with headings and sections

---

## 📞 Need Help?

**Can't get it working?**

1. Check the [main README](./README.md) for detailed documentation
2. Visit <https://mermaid.live> to test your diagram
3. See [Notion's Mermaid guide](https://www.notion.so/help/mermaid-diagrams)

**Diagram syntax questions?**

- [Mermaid Documentation](https://mermaid.js.org/)
- [Mermaid Tutorial](https://mermaid.js.org/intro/)

**Architecture questions?**

- See [Architecture Overview](../../temporal-orchestration-architecture.md)
- Review [Executive Summary](../../../EXECUTIVE_SUMMARY.md)

---

## ✨ You're Done

You now have beautiful, interactive architecture diagrams in Notion that:

- ✅ Render natively (no image uploads)
- ✅ Are editable (just edit the code block)
- ✅ Stay in sync (easy to update)
- ✅ Look professional (modern styling)

**Next**: Share your Notion page with the team and iterate based on feedback!

---

**Created**: November 2025
**Format**: Mermaid.js
**Platform**: Notion
**Time to Complete**: 5 minutes ⚡
