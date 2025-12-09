# Test Plan: Performance Tests

## Overview

Performance tests verify Phase 2 features perform well under realistic and stress conditions.

---

## PERF-1: Large Workflows

**Objective:** Test performance with workflows containing many nodes

### PERF-1.1: 100-Node Workflow

**Setup:**

1. Create workflow with 100 task nodes
2. 10 containers (5 sequence, 5 parallel)
3. 150 edges connecting nodes

**Metrics to Measure:**

- Initial render time
- Memory usage
- Frame rate during interactions
- Operation response times

---

**Test Case: Initial Load Performance**

**Steps:**

1. Load workflow
2. Measure time to full render
3. Check browser memory

**Expected Results:**

- ✓ Workflow loads in < 5 seconds
- ✓ All 100 nodes rendered correctly
- ✓ Memory usage < 200MB
- ✓ No UI freeze during load
- ✓ Progress indicator shown during load (optional)

**Tools:**

- Chrome DevTools → Performance
- Memory profiler

---

**Test Case: Pan Canvas Performance**

**Steps:**

1. With 100-node workflow loaded
2. Click and drag canvas to pan
3. Move cursor rapidly in circles
4. Monitor frame rate

**Expected Results:**

- ✓ Panning maintains 60fps
- ✓ No lag or stuttering
- ✓ Smooth visual experience
- ✓ CPU usage reasonable (< 80%)

---

**Test Case: Zoom Performance**

**Steps:**

1. Zoom in/out using Cmd + Scroll
2. Rapid zoom changes (in and out repeatedly)
3. Monitor frame rate

**Expected Results:**

- ✓ Zooming maintains 60fps
- ✓ All nodes scale correctly
- ✓ Text remains readable
- ✓ No layout glitches

---

**Test Case: Node Selection Performance**

**Steps:**

1. Rapidly click different nodes (20 nodes in 10 seconds)
2. Observe properties panel update speed

**Expected Results:**

- ✓ Each node selection responsive (< 100ms)
- ✓ Properties panel updates within 150ms
- ✓ No lag accumulation
- ✓ Memory stable (no memory leaks)

---

**Test Case: Auto-Positioning With Many Nodes**

**Steps:**

1. Create sequence container
2. Drag 50 nodes into container rapidly
3. Measure total time

**Expected Results:**

- ✓ Each auto-position calculation < 100ms
- ✓ Total time for 50 nodes < 5 seconds
- ✓ UI remains responsive during positioning
- ✓ All nodes positioned correctly

**Calculation Complexity:**

- Position calculation: O(n) where n = children count
- Container resize: O(1)
- Expected: 50 positions in ~2-3 seconds

---

### PERF-1.2: 500-Node Workflow (Stress Test)

**Setup:**

1. Create workflow with 500 task nodes
2. 50 containers
3. 800 edges

**Warning:** This is a stress test. Some performance degradation expected.

**Acceptance Criteria:**

- ✓ Workflow loads (may take 10-20 seconds)
- ✓ Application doesn't crash
- ✓ Basic operations still functional (pan, zoom, select)
- ✓ May show performance warning to user
- ✓ Memory usage < 500MB

**Degradation Acceptable:**

- Frame rate may drop to 30fps during heavy operations
- Auto-positioning may take several seconds
- Properties panel may update slower (< 500ms)

**Not Acceptable:**

- Complete UI freeze (> 5 seconds)
- Application crash
- Memory leak (continuous growth)
- Data corruption

**Pass Criteria:** Large workflows performant, stress test graceful degradation

---

## PERF-2: Memory Usage

**Objective:** Verify no memory leaks over extended use

### PERF-2.1: Repeated Operations

**Test Case: 100x Open/Close Properties Panel**

**Steps:**

1. Take initial heap snapshot
2. Select node 100 times (opens panel 100 times)
3. Deselect (closes panel) 100 times
4. Take final heap snapshot
5. Compare memory usage

**Expected Results:**

- ✓ Memory increase < 10MB (minimal growth)
- ✓ No detached DOM nodes accumulating
- ✓ Event listeners properly cleaned up
- ✓ Memory released after operations

**Tools:**

- Chrome DevTools → Memory → Heap Snapshots
- Compare snapshots

---

**Test Case: 100x Create/Delete Nodes**

**Steps:**

1. Initial heap snapshot
2. Create node, delete node (repeat 100x)
3. Force garbage collection (optional)
4. Final heap snapshot

**Expected Results:**

- ✓ Memory returns to baseline (± 5MB)
- ✓ No memory leaks
- ✓ Undo stack size reasonable (< 20MB)

---

**Test Case: 100x MCP Tree Refresh**

**Steps:**

1. Initial snapshot
2. Click refresh button 100 times
3. Final snapshot

**Expected Results:**

- ✓ Memory stable (< 20MB growth)
- ✓ No HTTP request accumulation
- ✓ Previous data released properly

---

**Test Case: Extended Session (1 Hour)**

**Steps:**

1. Use application continuously for 1 hour:
   - Create/edit/delete nodes
   - Open/close panels
   - Save/load workflows
   - Pan/zoom canvas
2. Monitor memory over time

**Expected Results:**

- ✓ Memory growth linear and reasonable (< 100MB/hour)
- ✓ OR: Memory stabilizes (GC working correctly)
- ✓ No continuous unbounded growth
- ✓ Application remains responsive after 1 hour

**Tools:**

- Chrome DevTools → Memory → Allocation Timeline
- Record timeline for 1 hour

**Pass Criteria:** No significant memory leaks, memory usage stable over time

---

## PERF-3: Animation Performance

**Objective:** Verify animations maintain 60fps

**Test Case: Properties Panel Slide Animation**

**Steps:**

1. Open DevTools → Performance
2. Start recording
3. Select node (panel opens)
4. Deselect (panel closes)
5. Stop recording
6. Analyze FPS

**Expected Results:**

- ✓ Animation maintains 60fps throughout
- ✓ No dropped frames
- ✓ Duration: 300ms ± 20ms
- ✓ No long tasks (> 50ms) during animation

---

**Test Case: Drag Performance**

**Steps:**

1. Start performance recording
2. Drag node across canvas rapidly
3. Stop recording
4. Analyze

**Expected Results:**

- ✓ Drag maintains 60fps
- ✓ Drag preview follows cursor smoothly (< 16ms latency)
- ✓ No jank or stuttering

---

**Test Case: Edge Animation Performance**

**Steps:**

1. Create edge with animation enabled
2. Record performance
3. Measure animation FPS

**Expected Results:**

- ✓ Edge animation 60fps
- ✓ No impact on other UI responsiveness
- ✓ Multiple animated edges (10+) still maintain 60fps

**Pass Criteria:** All animations smooth at 60fps, no performance impact

---

## PERF-4: Search and Filter Performance

**Objective:** Test MCP tree search performance

**Test Case: Search With Large Dataset**

**Setup:**

- 50 MCP servers
- 100 tools per server (5,000 tools total)

**Steps:**

1. Type search query "fetch"
2. Measure time to filter results
3. Type additional character "i" → "fetchi"
4. Measure filter update time

**Expected Results:**

- ✓ Initial filter: < 200ms
- ✓ Incremental filter (each keystroke): < 100ms
- ✓ Debounced to avoid excessive filtering (150ms delay)
- ✓ UI remains responsive while filtering
- ✓ Results accurate

---

**Test Case: Rapid Search Changes**

**Steps:**

1. Type "fetch", then immediately delete and type "transform"
2. Rapid text changes
3. Measure responsiveness

**Expected Results:**

- ✓ Debouncing prevents excessive work
- ✓ Only latest search term processed
- ✓ No lag in input field
- ✓ Results update correctly

**Pass Criteria:** Search fast even with large datasets, debouncing effective

---

## PERF-5: Concurrent Operations

**Objective:** Test performance when multiple operations occur simultaneously

**Test Case: Drag While Properties Panel Open**

**Steps:**

1. Open properties panel (select node)
2. While panel open, drag a different node
3. Monitor performance

**Expected Results:**

- ✓ Drag remains smooth (60fps)
- ✓ Panel remains responsive
- ✓ No performance degradation from concurrent operations

---

**Test Case: Auto-Position During Edge Creation**

**Steps:**

1. Start auto-positioning (drag node into container)
2. During auto-position animation, create an edge
3. Observe both operations

**Expected Results:**

- ✓ Both operations complete successfully
- ✓ No conflicts or race conditions
- ✓ Performance acceptable

---

**Test Case: Save While Editing**

**Steps:**

1. Rapidly edit multiple properties
2. Press Cmd+S to save while edits in progress
3. Measure save time

**Expected Results:**

- ✓ Save completes within 2 seconds
- ✓ All edits included in save
- ✓ UI remains responsive during save
- ✓ Background save doesn't block UI

**Pass Criteria:** Concurrent operations don't significantly degrade performance

---

## PERF-6: Startup Performance

**Objective:** Measure application initial load time

**Test Case: Cold Start**

**Steps:**

1. Clear browser cache
2. Close all tabs
3. Navigate to workflow editor URL
4. Measure time to interactive (TTI)

**Metrics:**

- First Contentful Paint (FCP)
- Largest Contentful Paint (LCP)
- Time to Interactive (TTI)
- Total Blocking Time (TBT)

**Expected Results:**

- ✓ FCP < 1.5 seconds
- ✓ LCP < 2.5 seconds
- ✓ TTI < 3.5 seconds
- ✓ TBT < 300ms

**Tools:**

- Lighthouse
- WebPageTest

---

**Test Case: Hot Start (Cached)**

**Steps:**

1. With cache populated
2. Navigate to workflow editor
3. Measure TTI

**Expected Results:**

- ✓ TTI < 1.5 seconds
- ✓ Cached resources used effectively
- ✓ Faster than cold start

**Pass Criteria:** Fast initial load, good Core Web Vitals

---

## PERF-7: Rendering Optimization

**Objective:** Verify rendering is optimized

**Test Case: Virtual Scrolling (if implemented)**

**Setup:**

- MCP tree with 1000 tools

**Steps:**

1. Scroll through MCP tree rapidly
2. Monitor DOM node count

**Expected Results:**

- ✓ Virtual scrolling limits rendered nodes
- ✓ DOM nodes < 50 (regardless of 1000 tools)
- ✓ Smooth scrolling (60fps)
- ✓ Minimal DOM updates

---

**Test Case: Canvas Culling (if implemented)**

**Setup:**

- 500 nodes on canvas

**Steps:**

1. Zoom out so only 50 nodes visible in viewport
2. Check rendering performance

**Expected Results:**

- ✓ Only visible nodes fully rendered (optional optimization)
- ✓ Off-screen nodes simplified or culled
- ✓ Performance better than rendering all 500 nodes

**Pass Criteria:** Rendering optimizations effective, good performance with large datasets

---

## Performance Benchmarks Summary

### Target Benchmarks

| Metric                     | Target    | Stress (Acceptable) |
| -------------------------- | --------- | ------------------- |
| Initial Load (empty)       | < 2s      | < 3s                |
| Initial Load (100 nodes)   | < 5s      | < 10s               |
| Node Selection             | < 100ms   | < 200ms             |
| Properties Panel Open      | < 150ms   | < 300ms             |
| Auto-Position Single Node  | < 100ms   | < 200ms             |
| Search Filter (1000 items) | < 200ms   | < 500ms             |
| Pan/Zoom FPS               | 60fps     | 30fps               |
| Animation FPS              | 60fps     | 45fps               |
| Memory (1hr session)       | < 300MB   | < 500MB             |
| Memory Growth              | < 50MB/hr | < 100MB/hr          |

---

## Test Tools

**Browser DevTools:**

- Performance profiler
- Memory profiler
- Network panel
- Rendering panel (FPS meter)

**Third-Party Tools:**

- Lighthouse (performance score)
- WebPageTest (detailed metrics)
- Bundle analyzer (code size)

---

## Test Summary

**Total Performance Test Categories:** 7

**Estimated Testing Time:**

- Quick performance check: 30 minutes
- Full performance suite: 3-4 hours

**Critical Performance Tests:**

- PERF-1 (Large Workflows)
- PERF-2 (Memory Usage)
- PERF-3 (Animation Performance)

**Pass Criteria:**

- 60fps animations
- Fast operations (< 200ms for most actions)
- No memory leaks
- Graceful degradation under stress
- Good Core Web Vitals (Lighthouse score > 90)
- Responsive with realistic workloads (100-200 nodes)
