import React from 'react';
import styled, { type DefaultTheme } from 'styled-components';

interface WorkflowInputsProps {
  name: string;
  description: string;
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
}

const InputWrapper = styled.div`
  flex: 1;
  max-width: 560px;
`;

const TitleInput = styled.input`
  font-size: ${({ theme }: { theme: DefaultTheme }) => theme.fontSizes.xl};
  font-weight: ${({ theme }: { theme: DefaultTheme }) => theme.fontWeights.bold};
  color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.textPrimary};
  background: transparent;
  border: none;
  outline: none;
  width: 100%;

  &::placeholder {
    color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.textMuted};
  }
`;

const DescriptionInput = styled.input`
  font-size: ${({ theme }: { theme: DefaultTheme }) => theme.fontSizes.sm};
  color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.textSecondary};
  background: transparent;
  border: none;
  outline: none;
  width: 100%;
  margin-top: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.xs};

  &::placeholder {
    color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.textMuted};
  }
`;

export function WorkflowInputs({
  name,
  description,
  onNameChange,
  onDescriptionChange,
}: WorkflowInputsProps) {
  return (
    <InputWrapper>
      <TitleInput
        type="text"
        placeholder="Workflow Name"
        value={name}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onNameChange(e.target.value)}
      />
      <DescriptionInput
        type="text"
        placeholder="Description (optional)"
        value={description}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onDescriptionChange(e.target.value)}
      />
    </InputWrapper>
  );
}
