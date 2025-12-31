import React from 'react';
import type { Edge } from 'reactflow';
import styled from 'styled-components';

import { Input, Stack, Text } from '../../../design-system';

interface EdgePropertiesProps {
  edge: Edge;
  onUpdate: (edgeId: string, data: Record<string, unknown>) => void;
}

const RadioGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

const RadioOption = styled.label`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.md};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    background-color: ${({ theme }) => theme.colors.surface};
  }
`;

const RadioInput = styled.input`
  margin-top: 2px;
  cursor: pointer;
  accent-color: ${({ theme }) => theme.colors.primary};
`;

const RadioContent = styled.div`
  flex: 1;
`;

const RadioTitle = styled.div`
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const Label = styled.label`
  display: block;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const ReadOnlyInput = styled(Input)`
  background-color: ${({ theme }) => theme.colors.surface};
  cursor: not-allowed;
  opacity: 0.7;
`;

const TextArea = styled.textarea`
  width: 100%;
  min-height: 80px;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-family: ${({ theme }) => theme.fonts.body};
  color: ${({ theme }) => theme.colors.textPrimary};
  background-color: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  outline: none;
  resize: vertical;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primary}20;
  }
`;

/**
 * Permission radio group component for tool-agent edges
 */
function PermissionRadioGroup({
  requiresPermission,
  edgeId,
  onChange,
}: {
  requiresPermission: boolean;
  edgeId: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <RadioGroup>
      <RadioOption>
        <RadioInput
          type="radio"
          name={`permission-${edgeId}`}
          checked={!requiresPermission}
          onChange={() => onChange(false)}
        />
        <RadioContent>
          <RadioTitle>Free to Use</RadioTitle>
          <Text variant="small" color="muted">
            The agent can use this tool without asking for permission each time
          </Text>
        </RadioContent>
      </RadioOption>

      <RadioOption>
        <RadioInput
          type="radio"
          name={`permission-${edgeId}`}
          checked={requiresPermission}
          onChange={() => onChange(true)}
        />
        <RadioContent>
          <RadioTitle>Requires Permission</RadioTitle>
          <Text variant="small" color="muted">
            The agent must request permission before using this tool
          </Text>
        </RadioContent>
      </RadioOption>
    </RadioGroup>
  );
}

function ToolAgentEdgeProperties({ edge, onUpdate }: EdgePropertiesProps) {
  const requiresPermission = edge.data?.requiresPermission ?? false;
  const toolName = edge.data?.toolName || edge.sourceNode?.data?.name || 'Unknown Tool';
  const agentName = edge.targetNode?.data?.name || 'Unknown Agent';
  const description = edge.data?.description || '';

  const handlePermissionChange = (newValue: boolean) => {
    onUpdate(edge.id, { ...edge.data, requiresPermission: newValue });
  };

  const handleDescriptionChange = (newValue: string) => {
    onUpdate(edge.id, { ...edge.data, description: newValue });
  };

  return (
    <Stack gap="md">
      <div>
        <Label>Tool Name</Label>
        <ReadOnlyInput type="text" value={toolName} readOnly disabled />
      </div>

      <div>
        <Label>Agent Name</Label>
        <ReadOnlyInput type="text" value={agentName} readOnly disabled />
      </div>

      <div>
        <Label>Permission Level</Label>
        <PermissionRadioGroup
          requiresPermission={requiresPermission}
          edgeId={edge.id}
          onChange={handlePermissionChange}
        />
      </div>

      <div>
        <Label htmlFor="description">Description (optional)</Label>
        <TextArea
          id="description"
          value={description}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            handleDescriptionChange(e.target.value)
          }
          placeholder="Add notes about this tool permission..."
        />
      </div>
    </Stack>
  );
}

function DefaultEdgeProperties({ edge }: { edge: Edge }) {
  const sourceNode = edge.sourceNode?.data?.name || edge.source;
  const targetNode = edge.targetNode?.data?.name || edge.target;

  return (
    <Stack gap="md">
      <div>
        <Label>Source Node</Label>
        <ReadOnlyInput type="text" value={sourceNode} readOnly disabled />
      </div>

      <div>
        <Label>Target Node</Label>
        <ReadOnlyInput type="text" value={targetNode} readOnly disabled />
      </div>

      <Text variant="small" color="muted">
        This edge type does not have additional configuration options.
      </Text>
    </Stack>
  );
}

export function EdgeProperties({ edge, onUpdate }: EdgePropertiesProps) {
  // Check if this is a tool-agent edge
  const isToolAgentEdge = edge.type === 'toolAgent' || edge.data?.requiresPermission !== undefined;

  if (isToolAgentEdge) {
    return <ToolAgentEdgeProperties edge={edge} onUpdate={onUpdate} />;
  }

  return <DefaultEdgeProperties edge={edge} />;
}
