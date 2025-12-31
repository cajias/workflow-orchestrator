/**
 * @deprecated This modal is deprecated and will be removed in a future release.
 * Use the PropertiesPanel component (apps/web/src/components/editor/PropertiesPanel.tsx)
 * for inline editing of edge permission properties instead.
 *
 * The PropertiesPanel provides a better user experience with:
 * - Inline editing without modal popups
 * - Real-time updates to the canvas
 * - Consistent property editing interface for edges and nodes
 *
 * This file is kept temporarily for backward compatibility during the transition.
 */

import React, { useState } from 'react';
import styled from 'styled-components';

import { Button, Stack, Text } from '../../design-system';
import {
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  ModalTitle,
} from '../../design-system/complex/Modal';

interface EdgePermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (requiresPermission: boolean) => void;
  toolName?: string;
  agentName?: string;
  serverName?: string;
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

  input:checked + div {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const RadioInput = styled.input`
  margin-top: 2px;
  cursor: pointer;
`;

const RadioContent = styled.div`
  flex: 1;
`;

const RadioTitle = styled.div`
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

interface PermissionRadioProps {
  checked: boolean;
  onChange: () => void;
  title: string;
  description: string;
}

function PermissionRadio({ checked, onChange, title, description }: PermissionRadioProps) {
  return (
    <RadioOption>
      <RadioInput type="radio" name="permission" checked={checked} onChange={onChange} />
      <RadioContent>
        <RadioTitle>{title}</RadioTitle>
        <Text variant="small" color="muted">
          {description}
        </Text>
      </RadioContent>
    </RadioOption>
  );
}

function PermissionDescription({
  agentName,
  toolName,
  serverName,
}: Pick<EdgePermissionModalProps, 'agentName' | 'toolName' | 'serverName'>) {
  return (
    <Text>
      Configure permission requirements for <strong>{agentName}</strong> to use{' '}
      <strong>{toolName}</strong>
      {serverName && (
        <>
          {' '}
          from <strong>{serverName}</strong>
        </>
      )}
      :
    </Text>
  );
}

function PermissionOptions({
  requiresPermission,
  onPermissionChange,
}: {
  requiresPermission: boolean;
  onPermissionChange: (value: boolean) => void;
}) {
  return (
    <RadioGroup>
      <PermissionRadio
        checked={!requiresPermission}
        onChange={() => onPermissionChange(false)}
        title="Free to Use"
        description="The agent can use this tool without asking for permission each time"
      />
      <PermissionRadio
        checked={requiresPermission}
        onChange={() => onPermissionChange(true)}
        title="Requires Permission"
        description="The agent must request permission before using this tool"
      />
    </RadioGroup>
  );
}

export function EdgePermissionModal({
  isOpen,
  onClose,
  onSave,
  toolName,
  agentName,
  serverName,
}: EdgePermissionModalProps) {
  const [requiresPermission, setRequiresPermission] = useState(false);
  const handleSave = () => {
    onSave(requiresPermission);
    onClose();
  };
  if (!isOpen) return null;
  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent width="md" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Tool Permission</ModalTitle>
          <ModalCloseButton onClick={onClose}>✕</ModalCloseButton>
        </ModalHeader>
        <ModalBody>
          <Stack gap="md">
            <PermissionDescription
              agentName={agentName}
              toolName={toolName}
              serverName={serverName}
            />
            <PermissionOptions
              requiresPermission={requiresPermission}
              onPermissionChange={setRequiresPermission}
            />
          </Stack>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save
          </Button>
        </ModalFooter>
      </ModalContent>
    </ModalOverlay>
  );
}
