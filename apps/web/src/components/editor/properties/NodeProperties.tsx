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

/**
 * Text input field with label and help text
 */
function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  helpText,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string | undefined) => void;
  placeholder?: string;
  helpText?: string;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="text"
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value || undefined)}
        placeholder={placeholder}
      />
      {helpText && (
        <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
          {helpText}
        </Text>
      )}
    </div>
  );
}

/**
 * Textarea field with label and help text
 */
function TextAreaField({
  id,
  label,
  value,
  onChange,
  placeholder,
  helpText,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string | undefined) => void;
  placeholder?: string;
  helpText?: string;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <TextArea
        id={id}
        value={value}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
          onChange(e.target.value || undefined)
        }
        placeholder={placeholder}
      />
      {helpText && (
        <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
          {helpText}
        </Text>
      )}
    </div>
  );
}

/**
 * Agent type selection field
 */
function AgentTypeField({
  value,
  agents,
  loading,
  onChange,
}: {
  value: string;
  agents: AgentInfo[];
  loading: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <Label htmlFor="agentType">Agent Type *</Label>
      <Select
        id="agentType"
        value={value || 'claude'}
        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value)}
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
  );
}

/**
 * Model selection field for Claude agents
 */
function ModelField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <Label htmlFor="model">Model *</Label>
      <Select
        id="model"
        value={value || 'claude-sonnet-4'}
        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value)}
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
  );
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
  return (
    <Stack gap="md">
      <TextField
        id="name"
        label="Task Name *"
        value={data.name || ''}
        onChange={(value) => onUpdate(node.id, { name: value })}
        placeholder="e.g., Fix authentication bug"
      />
      <AgentTypeField
        value={data.agentType || 'claude'}
        agents={agents}
        loading={loading}
        onChange={(value) => onUpdate(node.id, { agentType: value })}
      />
      {data.agentType === 'claude' && (
        <ModelField
          value={data.model || 'claude-sonnet-4'}
          onChange={(value) => onUpdate(node.id, { model: value })}
        />
      )}
      <TextAreaField
        id="prompt"
        label="Task Prompt *"
        value={data.prompt || ''}
        onChange={(value) => onUpdate(node.id, { prompt: value })}
        placeholder="Describe what you want the agent to do..."
        helpText="Be specific about what you want the agent to accomplish"
      />
      <TextField
        id="timeout"
        label="Timeout (optional)"
        value={data.timeout || ''}
        onChange={(value) => onUpdate(node.id, { timeout: value })}
        placeholder="e.g., 30m, 1h"
        helpText="Maximum time allowed for the agent to complete this task"
      />
    </Stack>
  );
}

/**
 * Tool type selection field
 */
function ToolTypeField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <Label htmlFor="toolType">Tool Type *</Label>
      <Select
        id="toolType"
        value={value || 'Read'}
        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value)}
      >
        {TOOL_TYPES.map((tool) => (
          <option key={tool.value} value={tool.value}>
            {tool.label}
          </option>
        ))}
      </Select>
      <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
        {TOOL_TYPES.find((t) => t.value === value)?.description}
      </Text>
    </div>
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
      <ToolTypeField
        value={data.toolType || 'Read'}
        onChange={(value) => handleChange('toolType', value)}
      />

      <TextField
        id="name"
        label="Tool Name *"
        value={data.name || ''}
        onChange={(value) => handleChange('name', value)}
        placeholder="e.g., read-config, search-logs"
        helpText="A unique identifier for this tool instance"
      />

      <TextField
        id="serverName"
        label="MCP Server Name (optional)"
        value={data.serverName || ''}
        onChange={(value) => handleChange('serverName', value)}
        placeholder="e.g., filesystem, github, notion"
        helpText="The MCP server that provides this tool"
      />

      <TextAreaField
        id="description"
        label="Description (optional)"
        value={data.description || ''}
        onChange={(value) => handleChange('description', value)}
        placeholder="Additional context about how this tool will be used..."
      />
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
