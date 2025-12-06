/**
 * Validation utilities for workflow editor properties
 */

import type { NodeData } from '../components/editor/FlowCanvas';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validate agent task node data
 */
export function validateAgentTask(data: NodeData): ValidationResult {
  const errors: string[] = [];

  if (!data.name || data.name.trim() === '') {
    errors.push('Task name is required');
  }

  if (!data.prompt || data.prompt.trim() === '') {
    errors.push('Task prompt is required');
  }

  if (!data.agentType || data.agentType.trim() === '') {
    errors.push('Agent type is required');
  }

  // Validate timeout format if provided
  if (data.timeout && data.timeout.trim() !== '') {
    const timeoutRegex = /^\d+[smh]$/;
    if (!timeoutRegex.test(data.timeout)) {
      errors.push(
        'Timeout must be in format: number followed by s (seconds), m (minutes), or h (hours)'
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate tool node data
 */
export function validateTool(data: NodeData): ValidationResult {
  const errors: string[] = [];

  if (!data.name || data.name.trim() === '') {
    errors.push('Tool name is required');
  }

  if (!data.toolType || data.toolType.trim() === '') {
    errors.push('Tool type is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate container node data (sequence/parallel)
 */
export function validateContainer(data: NodeData): ValidationResult {
  const errors: string[] = [];

  if (!data.name || data.name.trim() === '') {
    errors.push('Container name is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate edge permission level
 */
export function validateEdgePermission(requiresPermission: unknown): ValidationResult {
  const errors: string[] = [];

  if (typeof requiresPermission !== 'boolean') {
    errors.push('Permission level must be a boolean value');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate node data based on node type
 */
export function validateNodeData(nodeType: string, data: NodeData): ValidationResult {
  switch (nodeType) {
    case 'agent':
      return validateAgentTask(data);
    case 'tool':
      return validateTool(data);
    case 'sequenceContainer':
    case 'parallelContainer':
      return validateContainer(data);
    default:
      return {
        isValid: true,
        errors: [],
      };
  }
}
