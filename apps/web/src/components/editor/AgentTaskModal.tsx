/**
 * @deprecated This modal is deprecated and will be removed in a future release.
 * Use the PropertiesPanel component (apps/web/src/components/editor/PropertiesPanel.tsx)
 * for inline editing of agent task properties instead.
 *
 * The PropertiesPanel provides a better user experience with:
 * - Inline editing without modal popups
 * - Real-time updates to the canvas
 * - Consistent property editing interface for all node types
 *
 * This file is kept temporarily for backward compatibility during the transition.
 */

import React, { useState, useEffect } from 'react';
import styled, { type DefaultTheme } from 'styled-components';
import { toast } from 'sonner';

import { Button, Input, Stack, Text } from '../../design-system';
import {
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  ModalTitle,
} from '../../design-system/complex/Modal';
import { agentApi, type AgentInfo } from '../../lib/api';

interface AgentTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: AgentTaskData) => void;
  initialData?: AgentTaskData;
}

export interface AgentTaskData {
  name: string;
  prompt: string;
  agentType: string;
  model?: string;
  timeout?: string;
}

const CLAUDE_MODELS = [
  { value: 'claude-sonnet-4', label: 'Claude Sonnet 4' },
  { value: 'claude-sonnet-3.5', label: 'Claude Sonnet 3.5' },
  { value: 'claude-opus-3', label: 'Claude Opus 3' },
  { value: 'claude-haiku-3', label: 'Claude Haiku 3' },
];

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

function TaskNameField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <Label htmlFor="name">Task Name *</Label>
      <Input
        id="name"
        type="text"
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        placeholder="e.g., Fix authentication bug"
      />
    </div>
  );
}

function AgentTypeField({
  value,
  onChange,
  agents,
  loading,
}: {
  value: string;
  onChange: (value: string) => void;
  agents: AgentInfo[];
  loading: boolean;
}) {
  return (
    <div>
      <Label htmlFor="agentType">Agent Type *</Label>
      <Select
        id="agentType"
        value={value}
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

function ModelField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <Label htmlFor="model">Model *</Label>
      <Select
        id="model"
        value={value}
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

function PromptField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <Label htmlFor="prompt">Task Prompt *</Label>
      <TextArea
        id="prompt"
        value={value}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
        placeholder="Describe what you want the agent to do..."
      />
      <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
        Be specific about what you want the agent to accomplish
      </Text>
    </div>
  );
}

function TimeoutField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <Label htmlFor="timeout">Timeout (optional)</Label>
      <Input
        id="timeout"
        type="text"
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        placeholder="e.g., 30m, 1h"
      />
      <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
        Maximum time allowed for the agent to complete this task
      </Text>
    </div>
  );
}

function useAgentList(initialAgentType?: string) {
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [agentType, setAgentType] = useState(initialAgentType || 'claude');

  useEffect(() => {
    agentApi
      .list()
      .then((response) => {
        setAgents(response.agents);
        if (!initialAgentType && response.agents.length > 0) {
          setAgentType(response.agents[0].name);
        }
      })
      .catch((error) => {
        console.error('Failed to fetch agents:', error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [initialAgentType]);

  return { agents, loading, agentType, setAgentType };
}

interface AgentTaskFormProps {
  name: string;
  setName: (value: string) => void;
  agentType: string;
  setAgentType: (value: string) => void;
  agents: AgentInfo[];
  loading: boolean;
  model: string;
  setModel: (value: string) => void;
  prompt: string;
  setPrompt: (value: string) => void;
  timeout: string;
  setTimeout: (value: string) => void;
}

function AgentTaskForm({
  name,
  setName,
  agentType,
  setAgentType,
  agents,
  loading,
  model,
  setModel,
  prompt,
  setPrompt,
  timeout,
  setTimeout,
}: AgentTaskFormProps) {
  const needsModelSelection = agentType === 'claude';
  return (
    <Stack gap="md">
      <TaskNameField value={name} onChange={setName} />
      <AgentTypeField value={agentType} onChange={setAgentType} agents={agents} loading={loading} />
      {needsModelSelection && <ModelField value={model} onChange={setModel} />}
      <PromptField value={prompt} onChange={setPrompt} />
      <TimeoutField value={timeout} onChange={setTimeout} />
    </Stack>
  );
}

function useSaveHandler(
  name: string,
  prompt: string,
  agentType: string,
  model: string,
  timeout: string,
  onSave: (data: AgentTaskData) => void,
  onClose: () => void
) {
  return () => {
    if (!name || !prompt) {
      toast.error('Name and prompt are required');
      return;
    }
    onSave({
      name,
      prompt,
      agentType,
      model: agentType === 'claude' ? model : undefined,
      timeout: timeout || undefined,
    });
    onClose();
  };
}

export function AgentTaskModal({ isOpen, onClose, onSave, initialData }: AgentTaskModalProps) {
  const { agents, loading, agentType, setAgentType } = useAgentList(initialData?.agentType);
  const [name, setName] = useState(initialData?.name || '');
  const [prompt, setPrompt] = useState(initialData?.prompt || '');
  const [model, setModel] = useState(initialData?.model || 'claude-sonnet-4');
  const [timeout, setTimeout] = useState(initialData?.timeout || '');

  const handleSave = useSaveHandler(name, prompt, agentType, model, timeout, onSave, onClose);

  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent width="lg" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Configure Agent Task</ModalTitle>
          <ModalCloseButton onClick={onClose}>✕</ModalCloseButton>
        </ModalHeader>
        <ModalBody>
          <AgentTaskForm
            name={name}
            setName={setName}
            agentType={agentType}
            setAgentType={setAgentType}
            agents={agents}
            loading={loading}
            model={model}
            setModel={setModel}
            prompt={prompt}
            setPrompt={setPrompt}
            timeout={timeout}
            setTimeout={setTimeout}
          />
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save Task
          </Button>
        </ModalFooter>
      </ModalContent>
    </ModalOverlay>
  );
}
