import styled from 'styled-components';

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
  font-size: ${({ theme }) => theme.fontSizes.xl};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.textPrimary};
  background: transparent;
  border: none;
  outline: none;
  width: 100%;

  &::placeholder {
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

const DescriptionInput = styled.input`
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  background: transparent;
  border: none;
  outline: none;
  width: 100%;
  margin-top: ${({ theme }) => theme.spacing.xs};

  &::placeholder {
    color: ${({ theme }) => theme.colors.textMuted};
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
        onChange={(e) => onNameChange(e.target.value)}
      />
      <DescriptionInput
        type="text"
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
      />
    </InputWrapper>
  );
}
