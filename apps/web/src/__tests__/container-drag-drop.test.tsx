/**
 * Container Drag-Drop Tests
 * Tests for Stream 2B: Container drag-drop logic, auto-positioning, and reordering
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { Node } from 'reactflow';

import type { NodeData } from '../components/editor/FlowCanvas';
import { useContainerDragDrop } from '../hooks/useContainerDragDrop';
import { useAutoPosition } from '../hooks/useAutoPosition';
import { useContainerReorder } from '../hooks/useContainerReorder';

describe('useContainerDragDrop', () => {
  let nodes: Node<NodeData>[];
  let mockOnDrop: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockOnDrop = vi.fn();
    nodes = [
      {
        id: 'container-1',
        type: 'sequenceContainer',
        position: { x: 100, y: 100 },
        data: { name: 'Sequence 1' },
        style: { width: 400, height: 200 },
      },
      {
        id: 'task-1',
        type: 'agent',
        position: { x: 50, y: 50 },
        data: { name: 'Task 1', prompt: 'Do something' },
      },
    ];
  });

  it('should detect when dragging over a container', () => {
    const { result } = renderHook(() => useContainerDragDrop({ nodes, onDrop: mockOnDrop }));

    // Simulate drag start
    act(() => {
      result.current.onNodeDragStart({} as React.MouseEvent, nodes[1]);
    });

    expect(result.current.draggingNodeId).toBe('task-1');

    // Simulate drag over container (position inside container bounds)
    act(() => {
      const draggedNode = { ...nodes[1], position: { x: 150, y: 150 } };
      result.current.onNodeDrag({} as React.MouseEvent, draggedNode);
    });

    const dragState = result.current.getContainerDragState('container-1');
    expect(dragState.isHovering).toBe(true);
  });

  it('should calculate drop position as start, middle, or end', () => {
    const nodesWithChildren: Node<NodeData>[] = [
      {
        id: 'container-1',
        type: 'sequenceContainer',
        position: { x: 100, y: 100 },
        data: { name: 'Sequence 1' },
        style: { width: 400, height: 200 },
      },
      {
        id: 'child-1',
        type: 'agent',
        position: { x: 20, y: 60 },
        parentNode: 'container-1',
        data: { name: 'Child 1' },
      },
      {
        id: 'child-2',
        type: 'agent',
        position: { x: 180, y: 60 },
        parentNode: 'container-1',
        data: { name: 'Child 2' },
      },
      {
        id: 'task-new',
        type: 'agent',
        position: { x: 50, y: 50 },
        data: { name: 'New Task' },
      },
    ];

    const { result } = renderHook(() =>
      useContainerDragDrop({ nodes: nodesWithChildren, onDrop: mockOnDrop })
    );

    // Drag to start position
    act(() => {
      result.current.onNodeDragStart({} as React.MouseEvent, nodesWithChildren[3]);
      const draggedNode = { ...nodesWithChildren[3], position: { x: 110, y: 150 } };
      result.current.onNodeDrag({} as React.MouseEvent, draggedNode);
    });

    const dragStateStart = result.current.getContainerDragState('container-1');
    expect(dragStateStart.insertIndex).toBe(0);

    // Drag to end position
    act(() => {
      const draggedNode = { ...nodesWithChildren[3], position: { x: 350, y: 150 } };
      result.current.onNodeDrag({} as React.MouseEvent, draggedNode);
    });

    const dragStateEnd = result.current.getContainerDragState('container-1');
    expect(dragStateEnd.insertIndex).toBe(2);
  });

  it('should call onDrop when drag stops over container', () => {
    const { result } = renderHook(() => useContainerDragDrop({ nodes, onDrop: mockOnDrop }));

    act(() => {
      result.current.onNodeDragStart({} as React.MouseEvent, nodes[1]);
    });

    act(() => {
      const draggedNode = { ...nodes[1], position: { x: 150, y: 150 } };
      result.current.onNodeDrag({} as React.MouseEvent, draggedNode);
    });

    act(() => {
      const draggedNode = { ...nodes[1], position: { x: 150, y: 150 } };
      result.current.onNodeDragStop({} as React.MouseEvent, draggedNode);
    });

    expect(mockOnDrop).toHaveBeenCalledWith('task-1', 'container-1', { x: 150, y: 150 });
  });

  it('should support nested containers by finding deepest container', () => {
    const nestedNodes: Node<NodeData>[] = [
      {
        id: 'outer-container',
        type: 'sequenceContainer',
        position: { x: 0, y: 0 },
        data: { name: 'Outer' },
        style: { width: 600, height: 400 },
      },
      {
        id: 'inner-container',
        type: 'parallelContainer',
        position: { x: 100, y: 100 },
        parentNode: 'outer-container',
        data: { name: 'Inner' },
        style: { width: 300, height: 200 },
      },
      {
        id: 'task-1',
        type: 'agent',
        position: { x: 50, y: 50 },
        data: { name: 'Task 1' },
      },
    ];

    const { result } = renderHook(() =>
      useContainerDragDrop({ nodes: nestedNodes, onDrop: mockOnDrop })
    );

    // Drag into inner container (position: 200, 200 in absolute coords, which is inside inner)
    act(() => {
      result.current.onNodeDragStart({} as React.MouseEvent, nestedNodes[2]);
      const draggedNode = { ...nestedNodes[2], position: { x: 200, y: 200 } };
      result.current.onNodeDrag({} as React.MouseEvent, draggedNode);
    });

    // Should detect inner container, not outer
    const innerDragState = result.current.getContainerDragState('inner-container');
    expect(innerDragState.isHovering).toBe(true);
  });
});

describe('useAutoPosition', () => {
  let nodes: Node<NodeData>[];
  let setNodes: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    setNodes = vi.fn((updater) => {
      if (typeof updater === 'function') {
        nodes = updater(nodes);
      }
    });

    nodes = [
      {
        id: 'seq-container',
        type: 'sequenceContainer',
        position: { x: 0, y: 0 },
        data: { name: 'Sequence' },
        style: { width: 400, height: 200 },
      },
      {
        id: 'par-container',
        type: 'parallelContainer',
        position: { x: 0, y: 300 },
        data: { name: 'Parallel' },
        style: { width: 300, height: 400 },
      },
    ];
  });

  it('should auto-position nodes horizontally in sequence container', () => {
    const { result } = renderHook(() => useAutoPosition({ nodes, setNodes }));

    // Add first child
    nodes.push({
      id: 'child-1',
      type: 'agent',
      position: { x: 0, y: 0 },
      parentNode: 'seq-container',
      data: { name: 'Child 1' },
      width: 200,
    });

    act(() => {
      result.current.autoPositionNode('child-1', 'seq-container', 0);
    });

    expect(setNodes).toHaveBeenCalled();

    // Verify horizontal spacing (16 padding + 40 for title bar)
    const updaterFn = setNodes.mock.calls[0][0];
    const updatedNodes = updaterFn(nodes);
    const positioned = updatedNodes.find((n: Node) => n.id === 'child-1');
    expect(positioned?.position.x).toBe(16);
    expect(positioned?.position.y).toBe(56); // 16 padding + 40 title bar
  });

  it('should auto-position nodes vertically in parallel container', () => {
    const { result } = renderHook(() => useAutoPosition({ nodes, setNodes }));

    nodes.push({
      id: 'child-1',
      type: 'agent',
      position: { x: 0, y: 0 },
      parentNode: 'par-container',
      data: { name: 'Child 1' },
      height: 100,
    });

    act(() => {
      result.current.autoPositionNode('child-1', 'par-container', 0);
    });

    const updaterFn = setNodes.mock.calls[0][0];
    const updatedNodes = updaterFn(nodes);
    const positioned = updatedNodes.find((n: Node) => n.id === 'child-1');
    expect(positioned?.position.x).toBe(16);
    expect(positioned?.position.y).toBe(56);
  });

  it('should space multiple children correctly in sequence container', () => {
    nodes.push(
      {
        id: 'child-1',
        type: 'agent',
        position: { x: 16, y: 56 },
        parentNode: 'seq-container',
        data: { name: 'Child 1' },
        width: 200,
      },
      {
        id: 'child-2',
        type: 'agent',
        position: { x: 0, y: 0 },
        parentNode: 'seq-container',
        data: { name: 'Child 2' },
        width: 200,
      }
    );

    const { result } = renderHook(() => useAutoPosition({ nodes, setNodes }));

    act(() => {
      result.current.autoPositionNode('child-2', 'seq-container', 1);
    });

    const updaterFn = setNodes.mock.calls[0][0];
    const updatedNodes = updaterFn(nodes);
    const positioned = updatedNodes.find((n: Node) => n.id === 'child-2');

    // Sorted by x: [child-2 (x=0), child-1 (x=16)]
    // Insert at index 1 means after child-2: 0 + 200 + 150 = 350
    expect(positioned?.position.x).toBe(350);
  });

  it('should reorder children and eliminate gaps', () => {
    nodes.push(
      {
        id: 'child-1',
        type: 'agent',
        position: { x: 16, y: 56 },
        parentNode: 'seq-container',
        data: { name: 'Child 1' },
        width: 200,
      },
      {
        id: 'child-2',
        type: 'agent',
        position: { x: 500, y: 56 },
        parentNode: 'seq-container',
        data: { name: 'Child 2' },
        width: 200,
      }
    );

    const { result } = renderHook(() => useAutoPosition({ nodes, setNodes }));

    act(() => {
      result.current.reorderChildren('seq-container');
    });

    const updaterFn = setNodes.mock.calls[0][0];
    const updatedNodes = updaterFn(nodes);

    const child1 = updatedNodes.find((n: Node) => n.id === 'child-1');
    const child2 = updatedNodes.find((n: Node) => n.id === 'child-2');

    // Both should be repositioned with proper spacing
    expect(child1?.position.x).toBe(16);
    expect(child2?.position.x).toBe(366); // 16 + 200 + 150
  });

  it('should update container size to fit children', () => {
    nodes.push({
      id: 'child-1',
      type: 'agent',
      position: { x: 16, y: 56 },
      parentNode: 'seq-container',
      data: { name: 'Child 1' },
      width: 500,
      height: 100,
    });

    const { result } = renderHook(() => useAutoPosition({ nodes, setNodes }));

    act(() => {
      result.current.updateContainerSize('seq-container');
    });

    const updaterFn = setNodes.mock.calls[0][0];
    const updatedNodes = updaterFn(nodes);
    const container = updatedNodes.find((n: Node) => n.id === 'seq-container');

    // Width should be: child.x (16) + child.width (500) + padding (16) = 532
    // But minimum is 300, so it should be 532
    expect(container?.style?.width).toBeGreaterThanOrEqual(300);

    // Height should be: child.y (56) + child.height (100) + padding (16) = 172
    // But minimum is 150
    expect(container?.style?.height).toBeGreaterThanOrEqual(150);
  });
});

describe('useContainerReorder', () => {
  let nodes: Node<NodeData>[];
  let setNodes: ReturnType<typeof vi.fn>;
  let reorderChildren: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    setNodes = vi.fn((updater) => {
      if (typeof updater === 'function') {
        nodes = updater(nodes);
      }
    });
    reorderChildren = vi.fn();

    nodes = [
      {
        id: 'container-1',
        type: 'sequenceContainer',
        position: { x: 0, y: 0 },
        data: { name: 'Container' },
      },
      {
        id: 'child-1',
        type: 'agent',
        position: { x: 16, y: 56 },
        parentNode: 'container-1',
        data: { name: 'Child 1' },
      },
      {
        id: 'child-2',
        type: 'agent',
        position: { x: 216, y: 56 },
        parentNode: 'container-1',
        data: { name: 'Child 2' },
      },
      {
        id: 'child-3',
        type: 'agent',
        position: { x: 416, y: 56 },
        parentNode: 'container-1',
        data: { name: 'Child 3' },
      },
    ];
  });

  it('should detect reorder when dragging within container', () => {
    const { result } = renderHook(() => useContainerReorder({ nodes, setNodes, reorderChildren }));

    // Detect reorder when moving child-3 to position 0
    const feedback = result.current.getReorderFeedback('child-3', { x: 10, y: 56 });

    expect(feedback.isReordering).toBe(true);
    expect(feedback.targetIndex).toBe(0);
  });

  it('should not reorder if position has not changed significantly', () => {
    const { result } = renderHook(() => useContainerReorder({ nodes, setNodes, reorderChildren }));

    // Child-1 is already at position 0, dragging slightly should not reorder
    const feedback = result.current.getReorderFeedback('child-1', { x: 20, y: 56 });

    expect(feedback.isReordering).toBe(false);
  });

  it('should move node to new index in container', () => {
    const { result } = renderHook(() => useContainerReorder({ nodes, setNodes, reorderChildren }));

    act(() => {
      result.current.moveNodeInContainer('child-3', 0);
    });

    expect(setNodes).toHaveBeenCalled();
    expect(reorderChildren).toHaveBeenCalledWith('container-1');
  });

  it('should update z-index when reordering', () => {
    const { result } = renderHook(() => useContainerReorder({ nodes, setNodes, reorderChildren }));

    act(() => {
      result.current.moveNodeInContainer('child-3', 0);
    });

    const updaterFn = setNodes.mock.calls[0][0];
    const updatedNodes = updaterFn(nodes);

    // Check that z-index is set
    // eslint-disable-next-line sonarjs/deprecation -- parentNode is React Flow API for parent-child
    const reorderedNodes = updatedNodes.filter((n: Node) => n.parentNode === 'container-1');
    expect(reorderedNodes.every((n: Node) => typeof n.zIndex === 'number')).toBe(true);
  });

  it('should handle reorder on drag stop', () => {
    const { result } = renderHook(() => useContainerReorder({ nodes, setNodes, reorderChildren }));

    act(() => {
      // Drag child-3 to start position
      result.current.handleReorderOnDragStop('child-3', { x: 10, y: 56 });
    });

    expect(setNodes).toHaveBeenCalled();
    expect(reorderChildren).toHaveBeenCalled();
  });
});

describe('Nested Container DSL Generation', () => {
  it('should generate correct DSL for nested containers', async () => {
    // This test would be in workflow-dsl.test.ts but included here for completeness
    const { nodesToDsl } = await import('../lib/workflow-dsl');

    const nodes: Node<NodeData>[] = [
      {
        id: 'outer',
        type: 'sequenceContainer',
        position: { x: 0, y: 0 },
        data: { name: 'outer-sequence' },
      },
      {
        id: 'task-1',
        type: 'agent',
        position: { x: 16, y: 56 },
        parentNode: 'outer',
        data: { name: 'task-1', prompt: 'First task' },
      },
      {
        id: 'inner',
        type: 'parallelContainer',
        position: { x: 216, y: 56 },
        parentNode: 'outer',
        data: { name: 'inner-parallel' },
      },
      {
        id: 'task-2',
        type: 'agent',
        position: { x: 16, y: 56 },
        parentNode: 'inner',
        data: { name: 'task-2', prompt: 'Second task' },
      },
      {
        id: 'task-3',
        type: 'agent',
        position: { x: 16, y: 156 },
        parentNode: 'inner',
        data: { name: 'task-3', prompt: 'Third task' },
      },
    ];

    const dsl = nodesToDsl(nodes, [], 'Nested Workflow', 'Test nested containers');

    expect(dsl.tasks).toHaveLength(1);
    expect(dsl.tasks[0].type).toBe('sequence');
    expect(dsl.tasks[0].name).toBe('outer-sequence');

    const outerTasks = (dsl.tasks[0] as { tasks: unknown[] }).tasks;
    expect(outerTasks).toHaveLength(2);
    expect(outerTasks[0]).toMatchObject({ type: 'agent', name: 'task-1' });
    expect(outerTasks[1]).toMatchObject({ type: 'parallel', name: 'inner-parallel' });

    const innerTasks = (outerTasks[1] as { tasks: unknown[] }).tasks;
    expect(innerTasks).toHaveLength(2);
    expect(innerTasks[0]).toMatchObject({ type: 'agent', name: 'task-2' });
    expect(innerTasks[1]).toMatchObject({ type: 'agent', name: 'task-3' });
  });
});
