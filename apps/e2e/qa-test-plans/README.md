# Phase 2 QA Test Suite

## Overview

This test suite covers Phase 2 of the Workflow Editor UI enhancements, which includes:

1. **MCP Tree View** - Sidebar component for browsing and dragging MCP servers/tools
2. **Container Drag-Drop** - Auto-positioning logic for dragging nodes into sequence/parallel containers
3. **Properties Panel** - Inline side panel for editing node/edge properties

**Branch:** `feat/workflow-ui-phase2`
**Base:** Phase 1 (feat/workflow-editor PR #10)
**Files Changed:** 29 files, ~2,500 lines added
**Test Coverage:** 40+ new tests, 72/72 passing (361 total across workspace)

## Test Environment Setup

### Prerequisites

```bash
# Install dependencies
npm ci

# Start development server
cd apps/web
npm run dev

# Backend API should be running on http://localhost:3001
# Frontend should be running on http://localhost:5173
```

### Test Data Requirements

- At least 2 configured MCP servers with multiple tools each
- Sample workflow with existing nodes and containers
- Network access to MCP server endpoints

## Test Files

1. **[01-mcp-tree-view.md](./01-mcp-tree-view.md)** - MCP Tree View component tests
2. **[02-container-drag-drop.md](./02-container-drag-drop.md)** - Container auto-positioning tests
3. **[03-properties-panel.md](./03-properties-panel.md)** - Properties panel tests
4. **[04-integration-tests.md](./04-integration-tests.md)** - Cross-feature integration tests
5. **[05-regression-tests.md](./05-regression-tests.md)** - Phase 1 regression tests
6. **[06-visual-ux-tests.md](./06-visual-ux-tests.md)** - Visual design and UX tests
7. **[07-error-handling-tests.md](./07-error-handling-tests.md)** - Error handling scenarios
8. **[08-performance-tests.md](./08-performance-tests.md)** - Performance and load tests
9. **[09-accessibility-tests.md](./09-accessibility-tests.md)** - A11y compliance tests
10. **[10-browser-compatibility.md](./10-browser-compatibility.md)** - Cross-browser testing

## Test Execution Order

### Recommended Test Flow

1. **Environment Setup** - Verify test environment is configured correctly
2. **Feature Tests** (01-03) - Test each feature independently in isolation
3. **Integration Tests** (04) - Test features working together
4. **Regression Tests** (05) - Ensure no existing functionality broken
5. **Quality Tests** (06-10) - Visual, performance, accessibility, compatibility

### Quick Smoke Test

For rapid verification, run these critical tests:

- MCP Tree View: Tests 1.1, 1.6
- Container Drag-Drop: Tests 2.1, 2.2, 2.3
- Properties Panel: Tests 3.1, 3.3, 3.5
- Integration: Test INT-1

**Estimated time:** 30 minutes

### Full Test Suite

Complete all tests in all files.

**Estimated time:** 8-10 hours

## Test Status Tracking

Use this checklist to track test completion:

### Feature Tests

- [ ] 01 - MCP Tree View (10 tests)
- [ ] 02 - Container Drag-Drop (9 tests)
- [ ] 03 - Properties Panel (10 tests)

### Quality Tests

- [ ] 04 - Integration Tests (4 tests)
- [ ] 05 - Regression Tests (2 test suites)
- [ ] 06 - Visual/UX Tests (4 test categories)
- [ ] 07 - Error Handling (3 test categories)
- [ ] 08 - Performance Tests (2 test categories)
- [ ] 09 - Accessibility Tests (3 test categories)
- [ ] 10 - Browser Compatibility (6 browsers)

## Bug Reporting

See [bug-report-template.md](./bug-report-template.md) for the standard bug report format.

## Test Sign-Off

**QA Engineer:** **\*\***\_\_\_\_**\*\***
**Date:** **\*\***\_\_\_\_**\*\***
**Build Version:** **\*\***\_\_\_\_**\*\***
**Test Result:** ☐ Pass ☐ Pass with minor issues ☐ Fail

**Summary:**

- Total Tests: **\_\_\_\_**
- Passed: **\_\_\_\_**
- Failed: **\_\_\_\_**
- Blocked: **\_\_\_\_**
- Bugs Filed: **\_\_\_\_**

**Notes:**

---

## Known Issues / Limitations

1. **Performance:** Auto-positioning may lag slightly with 50+ children in single container
2. **Visual:** Drop indicator may flicker rapidly when dragging near container edge
3. **Browser:** Safari may show different drag cursor style
4. **Mobile:** Touch drag-drop limited support (use desktop for now)

## Support

For questions about the test suite or reporting issues:

- **Repository:** <https://github.com/cajias/workflow-orchestrator>
- **Branch:** feat/workflow-ui-phase2
- **Documentation:** See `/docs` directory in repository
