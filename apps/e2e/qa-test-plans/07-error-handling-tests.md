# Test Plan: Error Handling

## Overview

Error handling tests verify the application handles errors gracefully, provides useful error messages, and recovers from error states.

---

## ERR-1: API Failures

**Objective:** Verify graceful handling of backend API failures

### ERR-1.1: MCP API Failures

**Test Case: MCP API Returns 500 Error**

**Setup:**

1. Configure backend to return 500 Internal Server Error for `/api/mcp/servers` endpoint

**Steps:**

1. Load workflow editor
2. Observe MCP tree view behavior

**Expected Results:**

- ✓ Loading spinner shows initially
- ✓ After timeout/error, error message displayed:
  - "Failed to load MCP servers"
  - "Server error (500). Please try again later."
- ✓ Error icon (⚠️) displayed
- ✓ Retry button available: "Try Again"
- ✓ Rest of UI remains functional (can still use canvas)
- ✓ Console shows error details (for debugging)
- ✓ User-friendly message (no stack trace shown to user)

**Recovery:** 4. Fix backend (return 200 OK) 5. Click "Try Again" button

Expected:

- ✓ Successfully loads servers
- ✓ Error message disappears
- ✓ MCP tree populates with servers/tools

---

**Test Case: MCP API Returns 404 Not Found**

**Setup:**

1. Configure wrong API endpoint or remove endpoint

**Steps:**

1. Load workflow editor
2. Observe error

**Expected Results:**

- ✓ Error message: "MCP service not found. Please check configuration."
- ✓ Retry button available
- ✓ Helpful message suggesting configuration check

---

**Test Case: MCP API Timeout**

**Setup:**

1. Configure backend with 30-second delay

**Steps:**

1. Load workflow editor
2. Wait for timeout

**Expected Results:**

- ✓ Request times out after 10 seconds (configurable timeout)
- ✓ Error message: "Request timed out. Please check your connection."
- ✓ Retry button available
- ✓ No infinite loading state

---

**Test Case: MCP API Returns Malformed JSON**

**Setup:**

1. Configure backend to return invalid JSON

   ```
   { "servers": [ { "name": "Server1", "tools":  // missing closing bracket
   ```

**Steps:**

1. Load workflow editor
2. Observe error handling

**Expected Results:**

- ✓ Error caught and handled
- ✓ Error message: "Failed to parse server response. Please contact support."
- ✓ Application doesn't crash
- ✓ Console shows parsing error with details
- ✓ Retry button available

---

**Test Case: CORS Error**

**Setup:**

1. Configure backend without CORS headers
2. Access from different origin

**Steps:**

1. Load workflow editor
2. Observe error

**Expected Results:**

- ✓ Error message: "Connection blocked by CORS policy. Please check server configuration."
- ✓ Console shows CORS error details
- ✓ Helpful message for developers
- ✓ Retry button (won't help but doesn't hurt)

---

### ERR-1.2: Node/Edge Update API Failures

**Test Case: Failed to Update Node Properties**

**Setup:**

1. Configure backend to reject property updates (return 400 or 500)

**Steps:**

1. Select node
2. Edit property (change label)
3. Save (auto-save triggers)
4. Observe error

**Expected Results:**

- ✓ Error toast notification: "Failed to save changes"
- ✓ Property value reverts to previous value
- ✓ OR: Property shows warning icon, user can retry
- ✓ Unsaved changes indicator appears
- ✓ User prompted to retry or discard changes

---

**Test Case: Network Disconnection During Save**

**Setup:**

1. Use browser DevTools to go offline during save

**Steps:**

1. Make changes to workflow
2. Click Save
3. Immediately enable offline mode
4. Observe behavior

**Expected Results:**

- ✓ Save fails with network error
- ✓ Error message: "Network error. Changes not saved."
- ✓ Offline indicator appears
- ✓ Changes preserved locally (not lost)
- ✓ Retry button available
- ✓ Auto-retry when connection restored (optional)

**Recovery:** 5. Go back online 6. Click retry

Expected:

- ✓ Save succeeds
- ✓ Success message shown
- ✓ Changes persisted to backend

**Pass Criteria:** All API failures handled gracefully, useful error messages, recovery options available

---

## ERR-2: Invalid User Input

**Objective:** Verify validation prevents invalid data entry

### ERR-2.1: Text Field Validation

**Test Case: Empty Required Field**

**Steps:**

1. Select node
2. Clear label field (delete all text)
3. Tab to next field or click save

**Expected Results:**

- ✓ Validation error: "Label is required"
- ✓ Field border turns red
- ✓ Error message displayed below field
- ✓ Cannot save while error exists
- ✓ Focus returns to invalid field (optional)

---

**Test Case: Label Too Long**

**Setup:**

- Maximum label length: 100 characters

**Steps:**

1. Enter 101 characters in label field
2. Tab out

**Expected Results:**

- ✓ Validation error: "Label must be 100 characters or less"
- ✓ Character count shown: "101/100"
- ✓ Field border red
- ✓ Cannot save

---

### ERR-2.2: Number Field Validation

**Test Case: Non-Numeric Input in Number Field**

**Steps:**

1. Select node
2. Click in "Position X" field
3. Type "abc" (non-numeric)
4. Tab out

**Expected Results:**

- ✓ Validation error: "Position X must be a number"
- ✓ Field border red
- ✓ Input rejected or cleared
- ✓ Previous valid value restored

---

**Test Case: Number Out of Range**

**Setup:**

- Position fields may have min/max constraints

**Steps:**

1. Enter negative number: -9999
2. OR: Enter very large number: 99999999

**Expected Results:**

- ✓ If no range limit: Value accepted
- ✓ If range limit exists: Validation error shown
- ✓ Error message: "Value must be between X and Y"

---

### ERR-2.3: URL Field Validation

**Test Case: Invalid URL Format**

**Steps:**

1. Select MCP server node
2. Edit "Server URL" field
3. Enter invalid URL: "not-a-url"
4. Tab out

**Expected Results:**

- ✓ Validation error: "Invalid URL format"
- ✓ Field border red
- ✓ Suggested format shown: "Example: <http://localhost:3000>"
- ✓ Cannot save with invalid URL

---

**Test Case: Valid URL Formats**

**Valid URLs to Test:**

- `http://localhost:3000`
- `https://api.example.com`
- `http://192.168.1.1:8080`
- `https://example.com/path/to/resource`

**Expected Results:**

- ✓ All valid URLs accepted
- ✓ No validation errors
- ✓ URLs saved correctly

---

### ERR-2.4: Injection Attack Prevention

**Test Case: XSS Attempt in Text Fields**

**Steps:**

1. Attempt to enter script tags in various fields:
   - `<script>alert('XSS')</script>`
   - `<img src=x onerror=alert('XSS')>`
   - `javascript:alert('XSS')`

**Expected Results:**

- ✓ Input sanitized (script tags stripped or encoded)
- ✓ No JavaScript execution
- ✓ Safe display of user input
- ✓ Application not vulnerable to XSS

---

**Test Case: SQL Injection Attempt (if applicable)**

**Steps:**

1. Enter SQL injection payloads:
   - `'; DROP TABLE users; --`
   - `1' OR '1'='1`

**Expected Results:**

- ✓ Input sanitized or parameterized
- ✓ No SQL execution
- ✓ Backend protected against SQL injection
- ✓ Input either rejected or safely stored/displayed

**Pass Criteria:** All invalid inputs caught with clear error messages, no security vulnerabilities

---

## ERR-3: Race Conditions and State Management

**Objective:** Verify no race conditions or state inconsistencies

### ERR-3.1: Rapid Node Selection

**Test Case: Rapidly Switch Between Nodes**

**Steps:**

1. Create 5 nodes
2. Rapidly click between them (click new node every 100ms)
3. Observe properties panel behavior

**Expected Results:**

- ✓ Properties panel updates to show correct node each time
- ✓ No stale data displayed
- ✓ No flickering or incorrect data flash
- ✓ Latest selection always wins
- ✓ No race conditions between updates

---

**Test Case: Edit Property While Selecting Different Node**

**Steps:**

1. Select Node A
2. Start typing in label field
3. Immediately select Node B (mid-typing)

**Expected Results:**

- ✓ Edit to Node A saved or discarded cleanly
- ✓ Panel switches to Node B properties
- ✓ No partial edits applied to wrong node
- ✓ No data corruption

---

### ERR-3.2: Delete Node While Properties Panel Open\*\*

**Test Case: Delete Selected Node**

**Steps:**

1. Select node (properties panel open)
2. Press Delete key
3. Confirm deletion

**Expected Results:**

- ✓ Node deleted from canvas
- ✓ Properties panel closes immediately
- ✓ OR: Panel shows "Selected node no longer exists"
- ✓ No errors in console
- ✓ No "zombie" panel showing deleted node

---

**Test Case: Delete Node From Outside Panel**

**Steps:**

1. Select Node A (panel open)
2. Have someone else delete Node A via API or different browser tab
3. Observe panel behavior

**Expected Results:**

- ✓ Panel detects node deletion
- ✓ Error message: "This node has been deleted"
- ✓ Panel closes or disables editing
- ✓ No crash or undefined behavior

---

### ERR-3.3: Simultaneous Property Updates\*\*

**Test Case: Edit Same Property Twice Quickly**

**Steps:**

1. Edit label field: type "A"
2. Wait 100ms
3. Type "B"
4. Wait 100ms
5. Type "C"

**Expected Results:**

- ✓ Debouncing prevents excessive updates
- ✓ Only final value ("ABC") saved
- ✓ Intermediate updates not sent to backend
- ✓ No conflicting updates

---

**Test Case: Drag Node While Auto-Positioning In Progress**

**Steps:**

1. Drag node into container (auto-positioning starts)
2. Immediately drag same node to different position (before auto-position completes)

**Expected Results:**

- ✓ Manual drag position wins
- ✓ Auto-positioning cancelled or overridden
- ✓ No position jumping or glitching
- ✓ Final position is manual drag position

---

### ERR-3.4: Save Workflow During Active Operations\*\*

**Test Case: Save While Drag In Progress**

**Steps:**

1. Start dragging node
2. While drag cursor active, press Cmd+S (save)

**Expected Results:**

- ✓ Drag completes first
- ✓ Then save executes
- ✓ OR: Save queued until drag completes
- ✓ No corrupt state saved

---

**Test Case: Save While Properties Editing**

**Steps:**

1. Click in label field, start typing
2. Immediately press Cmd+S (before typing finishes)

**Expected Results:**

- ✓ Current edit saved (debounced value)
- ✓ OR: Edit committed, then save executes
- ✓ Workflow saved with latest changes
- ✓ No partial edits lost

**Pass Criteria:** No race conditions, state always consistent, operations queue properly

---

## ERR-4: Edge Cases

**Objective:** Test unusual but valid scenarios

**Test Case: Empty Workflow**

**Steps:**

1. Load workflow editor with no nodes
2. Try to save empty workflow
3. Try to export empty workflow

**Expected Results:**

- ✓ Empty workflow handled gracefully
- ✓ Save succeeds (saves empty workflow)
- ✓ Export succeeds (exports empty data)
- ✓ No errors or crashes

---

**Test Case: Very Large Workflow**

**Steps:**

1. Create workflow with 500 nodes
2. Test all features

**Expected Results:**

- ✓ Application remains responsive
- ✓ May show performance warnings
- ✓ All features still work (may be slower)
- ✓ No crashes due to size

---

**Test Case: Extremely Long Text**

**Steps:**

1. Paste 10,000 characters into description field
2. Save

**Expected Results:**

- ✓ Field handles long text
- ✓ Scrolling within field works
- ✓ May show warning: "Description is very long"
- ✓ Save completes (may truncate or warn)
- ✓ No crash or freeze

---

**Test Case: Special Characters**

**Steps:**

1. Enter special characters in text fields:
   - Unicode: "测试 🎉 αβγ"
   - Emoji: "😀😁😂🤣"
   - Symbols: "!@#$%^&\*()\_+"

**Expected Results:**

- ✓ All characters accepted
- ✓ Displayed correctly
- ✓ Saved correctly
- ✓ Loaded correctly

---

**Test Case: Circular References (if applicable)**

**Steps:**

1. Try to create circular dependency:
   - Container A inside Container B
   - Try to put Container B inside Container A

**Expected Results:**

- ✓ Circular reference detected
- ✓ Error message: "Cannot create circular reference"
- ✓ Operation blocked
- ✓ Application remains stable

**Pass Criteria:** All edge cases handled without crashes, appropriate warnings shown

---

## Test Summary

**Total Error Handling Categories:** 4

**Estimated Testing Time:**

- Quick error check: 30 minutes
- Full error handling suite: 2-3 hours

**Critical Error Tests:**

- ERR-1 (API Failures)
- ERR-2 (Invalid User Input)
- ERR-3 (Race Conditions)

**Pass Criteria:**

- All errors handled gracefully (no crashes)
- User-friendly error messages (no technical jargon)
- Recovery options available (retry, cancel, etc.)
- No data loss due to errors
- Application remains stable after errors
- Security: No XSS, SQL injection, or other vulnerabilities
- State consistency maintained under all error conditions
