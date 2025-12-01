import styled from 'styled-components';

import { Row } from '../../design-system';

import { ActionButtons } from './ActionButtons';
import { WorkflowInputs } from './WorkflowInputs';

interface EditorHeaderProps {
  name: string;
  description: string;
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
  showJson: boolean;
  onToggleJson: () => void;
  isNew: boolean;
  onSave: () => void;
  onRun: () => void;
  isSaving: boolean;
  isRunning: boolean;
}

const Header = styled.header`
  background-color: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  padding: ${({ theme }) => theme.spacing.lg} ${({ theme }) => theme.spacing.xl};
`;

export function EditorHeader({
  name,
  description,
  onNameChange,
  onDescriptionChange,
  showJson,
  onToggleJson,
  isNew,
  onSave,
  onRun,
  isSaving,
  isRunning,
}: EditorHeaderProps) {
  return (
    <Header>
      <Row justify="between" align="start">
        <WorkflowInputs
          name={name}
          description={description}
          onNameChange={onNameChange}
          onDescriptionChange={onDescriptionChange}
        />
        <ActionButtons
          showJson={showJson}
          onToggleJson={onToggleJson}
          isNew={isNew}
          onSave={onSave}
          onRun={onRun}
          isSaving={isSaving}
          isRunning={isRunning}
        />
      </Row>
    </Header>
  );
}
