import type { Node, Edge } from 'reactflow';

import type { NodeData } from '../components/editor';

import type { WorkflowDSL, ToolDefinition, TaskDefinition } from './types';

interface EdgeData {
  requiresPermission?: boolean;
}

function extractToolDefinitions(
  nodes: Node<NodeData>[],
  edges: Edge<EdgeData>[]
): ToolDefinition[] {
  const toolNodes = nodes.filter((n) => n.type === 'tool');
  return toolNodes.map((node) => {
    const toolName = node.data.name || node.id;
    const toolEdges = edges.filter((e) => e.source === node.id || e.target === node.id);
    const requiresPermission = toolEdges.some((e) => e.data?.requiresPermission === true);

    return {
      name: toolName,
      type: node.data.toolType || 'Read',
      description: node.data.description,
      requiresPermission,
    };
  });
}

function buildAgentToolsMap(
  nodes: Node<NodeData>[],
  edges: Edge<EdgeData>[]
): Map<string, string[]> {
  const agentTools = new Map<string, string[]>();

  edges.forEach((edge) => {
    const sourceNode = nodes.find((n) => n.id === edge.source);
    const targetNode = nodes.find((n) => n.id === edge.target);

    let agentId: string | null = null;
    let toolId: string | null = null;

    if (sourceNode?.type === 'agent' && targetNode?.type === 'tool') {
      agentId = edge.source;
      toolId = edge.target;
    } else if (sourceNode?.type === 'tool' && targetNode?.type === 'agent') {
      agentId = edge.target;
      toolId = edge.source;
    }

    if (agentId && toolId) {
      const toolNode = nodes.find((n) => n.id === toolId);
      const toolName = toolNode?.data.name || toolId;

      const existingTools = agentTools.get(agentId);
      if (existingTools) {
        existingTools.push(toolName);
      } else {
        agentTools.set(agentId, [toolName]);
      }
    }
  });

  return agentTools;
}

/**
 * Create a task definition based on node type
 */
function createTaskFromNode(
  node: Node<NodeData>,
  nodeName: string,
  childTasks: TaskDefinition[],
  agentTools: Map<string, string[]>
): TaskDefinition | null {
  switch (node.type) {
    case 'agent':
      return {
        name: nodeName,
        type: 'agent' as const,
        agentType: node.data.agentType,
        prompt: node.data.prompt || '',
        config: {
          model: node.data.model,
          allowedTools: agentTools.get(node.id) || [],
        },
        timeout: node.data.timeout,
      };
    case 'sequenceContainer':
      return { name: nodeName, type: 'sequence' as const, tasks: childTasks };
    case 'parallelContainer':
      return { name: nodeName, type: 'parallel' as const, tasks: childTasks };
    case 'sequence':
      return { name: nodeName, type: 'sequence' as const, tasks: [] };
    case 'parallel':
      return { name: nodeName, type: 'parallel' as const, tasks: [] };
    case 'conditional':
      return {
        name: nodeName,
        type: 'conditional' as const,
        condition: node.data.condition || 'true',
        then: [],
      };
    default:
      return null;
  }
}

/**
 * Build a single task definition from a node and its children (recursive)
 */
function buildTask(
  node: Node<NodeData>,
  nodes: Node<NodeData>[],
  agentTools: Map<string, string[]>
): TaskDefinition | null {
  const nodeName = node.data.name || node.id;

  // Get children of this node
  const children = nodes
    .filter((n) => n.parentNode === node.id)
    .sort((a, b) => {
      // Sort by position (horizontal for sequence, vertical for parallel)
      if (node.type === 'sequenceContainer') {
        return a.position.x - b.position.x;
      }
      return a.position.y - b.position.y;
    });

  const childTasks = children
    .map((child) => buildTask(child, nodes, agentTools))
    .filter((task): task is TaskDefinition => task !== null);

  return createTaskFromNode(node, nodeName, childTasks, agentTools);
}

/**
 * Build a tree structure from flat nodes based on parent-child relationships
 */
function buildNodeTree(nodes: Node<NodeData>[], agentTools: Map<string, string[]>) {
  // Get root nodes (no parent)
  const rootNodes = nodes.filter((n) => !n.parentNode && n.type !== 'tool');

  return rootNodes
    .map((node) => buildTask(node, nodes, agentTools))
    .filter((task): task is TaskDefinition => task !== null);
}

function createTaskDefinitions(nodes: Node<NodeData>[], agentTools: Map<string, string[]>) {
  // Use tree-based approach for nested containers
  return buildNodeTree(nodes, agentTools);
}

export function nodesToDsl(
  nodes: Node<NodeData>[],
  edges: Edge<EdgeData>[],
  name: string,
  description: string
): WorkflowDSL {
  const tools = extractToolDefinitions(nodes, edges);
  const agentTools = buildAgentToolsMap(nodes, edges);
  const tasks = createTaskDefinitions(nodes, agentTools);

  return {
    version: '1.0',
    name: name || 'Untitled Workflow',
    description,
    tools: tools.length > 0 ? tools : undefined,
    tasks,
  };
}
