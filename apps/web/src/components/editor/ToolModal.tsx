/**
 * @deprecated This modal is deprecated and will be removed in a future release.
 * Use the PropertiesPanel component (apps/web/src/components/editor/PropertiesPanel.tsx)
 * for inline editing of tool properties instead.
 *
 * The PropertiesPanel provides a better user experience with:
 * - Inline editing without modal popups
 * - Real-time updates to the canvas
 * - Consistent property editing interface for all node types
 *
 * This file is kept temporarily for backward compatibility during the transition.
 */

import React, { useState } from 'react';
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

interface ToolModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ToolData) => void;
  initialData?: ToolData;
}

export interface ToolData {
  name: string;
  toolType: string;
  description?: string;
  serverName?: string;
}

// Common Claude Code tools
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
  min-height: 80px;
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

function ToolTypeField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <Label htmlFor="toolType">Tool Type *</Label>
      <Select
        id="toolType"
        value={value}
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

function ToolNameField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <Label htmlFor="name">Tool Name *</Label>
      <Input
        id="name"
        type="text"
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        placeholder="e.g., read-config, search-logs"
      />
      <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
        A unique identifier for this tool instance
      </Text>
    </div>
  );
}

function ServerNameField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <Label htmlFor="serverName">MCP Server Name (optional)</Label>
      <Input
        id="serverName"
        type="text"
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        placeholder="e.g., filesystem, github, notion"
      />
      <Text variant="small" color="muted" style={{ marginTop: '4px' }}>
        The MCP server that provides this tool
      </Text>
    </div>
  );
}

function DescriptionField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <Label htmlFor="description">Description (optional)</Label>
      <TextArea
        id="description"
        value={value}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
        placeholder="Additional context about how this tool will be used..."
      />
    </div>
  );
}

export function ToolModal({ isOpen, onClose, onSave, initialData }: ToolModalProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [toolType, setToolType] = useState(initialData?.toolType || 'Read');
  const [description, setDescription] = useState(initialData?.description || '');
  const [serverName, setServerName] = useState(initialData?.serverName || '');

  const handleSave = () => {
    if (!name || !toolType) {
      toast.error('Name and tool type are required');
      return;
    }

    onSave({
      name,
      toolType,
      description: description || undefined,
      serverName: serverName || undefined,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent width="lg" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Configure Tool</ModalTitle>
          <ModalCloseButton onClick={onClose}>✕</ModalCloseButton>
        </ModalHeader>

        <ModalBody>
          <Stack gap="md">
            <ToolTypeField value={toolType} onChange={setToolType} />
            <ToolNameField value={name} onChange={setName} />
            <ServerNameField value={serverName} onChange={setServerName} />
            <DescriptionField value={description} onChange={setDescription} />
          </Stack>
        </ModalBody>

        <ModalFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save Tool
          </Button>
        </ModalFooter>
      </ModalContent>
    </ModalOverlay>
  );
}
