import type { Node } from 'reactflow';

import type { NodeData } from '../components/editor';

import type { WorkflowDSL } from './types';

export function nodesToDsl(
  nodes: Node<NodeData>[],
  name: string,
  description: string
): WorkflowDSL {
  return {
    version: '1.0',
    name: name || 'Untitled Workflow',
    description,
    tasks: nodes.map((node) => {
      const nodeName = node.data.name || node.id;
      switch (node.type) {
        case 'agent':
          return { name: nodeName, type: 'agent' as const, prompt: node.data.prompt || '' };
        case 'sequence':
          return { name: nodeName, type: 'sequence' as const, tasks: [] };
        case 'parallel':
          return { name: nodeName, type: 'parallel' as const, tasks: [] };
        default:
          return {
            name: nodeName,
            type: 'conditional' as const,
            condition: node.data.condition || 'true',
            then: [],
          };
      }
    }),
  };
}
