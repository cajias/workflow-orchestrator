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

            <RadioGroup>
              <RadioOption>
                <RadioInput
                  type="radio"
                  name="permission"
                  checked={!requiresPermission}
                  onChange={() => setRequiresPermission(false)}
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
                  name="permission"
                  checked={requiresPermission}
                  onChange={() => setRequiresPermission(true)}
                />
                <RadioContent>
                  <RadioTitle>Requires Permission</RadioTitle>
                  <Text variant="small" color="muted">
                    The agent must request permission before using this tool
                  </Text>
                </RadioContent>
              </RadioOption>
            </RadioGroup>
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
