import React, { useEffect, useState } from 'react';
import type { Node } from 'reactflow';
import styled, { type DefaultTheme } from 'styled-components';
import { toast } from 'sonner';

import { Input, Stack, Text } from '../../../design-system';
import { agentApi, type AgentInfo } from '../../../lib/api';
import type { NodeData } from '../FlowCanvas';

interface NodePropertiesProps {
  node: Node<NodeData>;
  onUpdate: (nodeId: string, data: Partial<NodeData>) => void;
}

const Label = styled.label`
  display: block;
  font-size: ${({ theme }: { theme: DefaultTheme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }: { theme: DefaultTheme }) => theme.fontWeights.medium};
  color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.textPrimary};
  margin-bottom: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.xs};
`;

const Select = styled.select`
  width: 100%;
  padding: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.sm}
    ${({ theme }: { theme: DefaultTheme }) => theme.spacing.md};
  font-size: ${({ theme }: { theme: DefaultTheme }) => theme.fontSizes.sm};
  color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.textPrimary};
  background-color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.background};
  border: 1px solid ${({ theme }: { theme: DefaultTheme }) => theme.colors.border};
  border-radius: ${({ theme }: { theme: DefaultTheme }) => theme.radii.md};
  outline: none;
  transition: all ${({ theme }: { theme: DefaultTheme }) => theme.transitions.fast};

  &:focus {
    border-color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }: { theme: DefaultTheme }) => theme.colors.primary}20;
  }

  &:disabled {
    background-color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.surface};
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  min-height: 100px;
  padding: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.sm}
    ${({ theme }: { theme: DefaultTheme }) => theme.spacing.md};
  font-size: ${({ theme }: { theme: DefaultTheme }) => theme.fontSizes.sm};
  font-family: ${({ theme }: { theme: DefaultTheme }) => theme.fonts.body};
  color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.textPrimary};
  background-color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.background};
  border: 1px solid ${({ theme }: { theme: DefaultTheme }) => theme.colors.border};
  border-radius: ${({ theme }: { theme: DefaultTheme }) => theme.radii.md};
  outline: none;
  resize: vertical;
  transition: all ${({ theme }: { theme: DefaultTheme }) => theme.transitions.fast};

  &:focus {
    border-color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }: { theme: DefaultTheme }) => theme.colors.primary}20;
  }
`;

const CLAUDE_MODELS = [
  { value: 'claude-sonnet-4', label: 'Claude Sonnet 4' },
  { value: 'claude-sonnet-3.5', label: 'Claude Sonnet 3.5' },
  { value: 'claude-opus-3', label: 'Claude Opus 3' },
  { value: 'claude-haiku-3', label: 'Claude Haiku 3' },
];

const TOOL_TYPES = [
  { value: 'Read', label: 'Read', description: 'Read files from the filesystem' },
  { value: 'Write', label: 'Write', description: 'Write files to the filesystem' },
  { value: 'Edit', label: 'Edit', description: 'Edit existing files' },
  { value: 'Bash', label: 'Bash', description: 'Execute bash commands' },
  { value: 'Grep', label: 'Grep', description: 'Search file contents with regex' },
  { value: 'Glob', label: 'Glob', description: 'Find files by pattern' },
  { value: 'WebSearch', label: 'Web Search', description: 'Search the web' },
  { value: 'WebFetch', label: 'Web Fetch', description: 'Fetch web content' },
  { value: 'Task', label: 'Task', description: 'Spawn sub-agents' },
];

function useAgentList() {
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    agentApi
      .list()
      .then((response) => {
        setAgents(response.agents);
      })
      .catch((error) => {
        console.error('Failed to fetch agents:', error);
        toast.error('Failed to load agents');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return { agents, loading };
}

function AgentTaskProperties({
  node,
  onUpdate,
}: {
  node: Node<NodeData>;
  onUpdate: (nodeId: string, data: Partial<NodeData>) => void;
}) {
  const { agents, loading } = useAgentList();
  const data = node.data;

  const handleChange = (field: keyof NodeData, value: string | undefined) => {
    onUpdate(node.id, { [field]: value });
  };

  const needsModelSelection = data.agentType === 'claude';

  return (
    <Stack gap="md">
      <div>
        <Label htmlFor="name">Task Name *</Label>
        <Input
          id="name"
          type="text"
          value={data.name || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            handleChange('name', e.target.value)
          }
          placeholder="e.g., Fix authentication bug"
        />
      </div>

      <div>
        <Label htmlFor="agentType">Agent Type *</Label>
        <Select
          id="agentType"
          value={data.agentType || 'claude'}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            handleChange('agentType', e.target.value)
          }
          disabled={loading || agents.length === 0}
        >
          {loading ? (
            <option>Loading agents...</option>
          ) : agents.length === 0 ? (
            <option>No agents available</option>
          ) : (
            agents.map((agent) => (
              <option key={agent.name} value={agent.name}>
                {agent.name} - {agent.description}
              </option>
            ))
          )}
        </Select>
        <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
          Select which AI agent to use for this task
        </Text>
      </div>

      {needsModelSelection && (
        <div>
          <Label htmlFor="model">Model *</Label>
          <Select
            id="model"
            value={data.model || 'claude-sonnet-4'}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              handleChange('model', e.target.value)
            }
          >
            {CLAUDE_MODELS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </Select>
          <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
            Claude model to use for this task
          </Text>
        </div>
      )}

      <div>
        <Label htmlFor="prompt">Task Prompt *</Label>
        <TextArea
          id="prompt"
          value={data.prompt || ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            handleChange('prompt', e.target.value)
          }
          placeholder="Describe what you want the agent to do..."
        />
        <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
          Be specific about what you want the agent to accomplish
        </Text>
      </div>

      <div>
        <Label htmlFor="timeout">Timeout (optional)</Label>
        <Input
          id="timeout"
          type="text"
          value={data.timeout || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            handleChange('timeout', e.target.value || undefined)
          }
          placeholder="e.g., 30m, 1h"
        />
        <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
          Maximum time allowed for the agent to complete this task
        </Text>
      </div>
    </Stack>
  );
}

function ToolProperties({
  node,
  onUpdate,
}: {
  node: Node<NodeData>;
  onUpdate: (nodeId: string, data: Partial<NodeData>) => void;
}) {
  const data = node.data;

  const handleChange = (field: keyof NodeData, value: string | undefined) => {
    onUpdate(node.id, { [field]: value });
  };

  return (
    <Stack gap="md">
      <div>
        <Label htmlFor="toolType">Tool Type *</Label>
        <Select
          id="toolType"
          value={data.toolType || 'Read'}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            handleChange('toolType', e.target.value)
          }
        >
          {TOOL_TYPES.map((tool) => (
            <option key={tool.value} value={tool.value}>
              {tool.label}
            </option>
          ))}
        </Select>
        <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
          {TOOL_TYPES.find((t) => t.value === data.toolType)?.description}
        </Text>
      </div>

      <div>
        <Label htmlFor="name">Tool Name *</Label>
        <Input
          id="name"
          type="text"
          value={data.name || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            handleChange('name', e.target.value)
          }
          placeholder="e.g., read-config, search-logs"
        />
        <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
          A unique identifier for this tool instance
        </Text>
      </div>

      <div>
        <Label htmlFor="serverName">MCP Server Name (optional)</Label>
        <Input
          id="serverName"
          type="text"
          value={data.serverName || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            handleChange('serverName', e.target.value || undefined)
          }
          placeholder="e.g., filesystem, github, notion"
        />
        <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
          The MCP server that provides this tool
        </Text>
      </div>

      <div>
        <Label htmlFor="description">Description (optional)</Label>
        <TextArea
          id="description"
          value={data.description || ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            handleChange('description', e.target.value || undefined)
          }
          placeholder="Additional context about how this tool will be used..."
        />
      </div>
    </Stack>
  );
}

function ContainerProperties({
  node,
  onUpdate,
}: {
  node: Node<NodeData>;
  onUpdate: (nodeId: string, data: Partial<NodeData>) => void;
}) {
  const data = node.data;

  const handleChange = (field: keyof NodeData, value: string | undefined) => {
    onUpdate(node.id, { [field]: value });
  };

  return (
    <Stack gap="md">
      <div>
        <Label htmlFor="name">Container Name *</Label>
        <Input
          id="name"
          type="text"
          value={data.name || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            handleChange('name', e.target.value)
          }
          placeholder="e.g., Parallel Analysis Tasks"
        />
      </div>

      <div>
        <Label htmlFor="description">Description (optional)</Label>
        <TextArea
          id="description"
          value={data.description || ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            handleChange('description', e.target.value || undefined)
          }
          placeholder="Describe the purpose of this container..."
        />
      </div>
    </Stack>
  );
}

export function NodeProperties({ node, onUpdate }: NodePropertiesProps) {
  switch (node.type) {
    case 'agent':
      return <AgentTaskProperties node={node} onUpdate={onUpdate} />;
    case 'tool':
      return <ToolProperties node={node} onUpdate={onUpdate} />;
    case 'sequenceContainer':
    case 'parallelContainer':
      return <ContainerProperties node={node} onUpdate={onUpdate} />;
    default:
      return (
        <Text color="muted">
          No properties available for this node type: {node.type || 'unknown'}
        </Text>
      );
  }
}
