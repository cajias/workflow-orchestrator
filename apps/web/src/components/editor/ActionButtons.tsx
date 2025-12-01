import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

import { Button, Row } from '../../design-system';

interface ActionButtonsProps {
  showJson: boolean;
  onToggleJson: () => void;
  isNew: boolean;
  onSave: () => void;
  onRun: () => void;
  isSaving: boolean;
  isRunning: boolean;
}

const ButtonGroup = styled(Row)`
  flex-shrink: 0;
`;

export function ActionButtons({
  showJson,
  onToggleJson,
  isNew,
  onSave,
  onRun,
  isSaving,
  isRunning,
}: ActionButtonsProps) {
  const navigate = useNavigate();

  return (
    <ButtonGroup gap="sm">
      <Button variant="secondary" onClick={onToggleJson}>
        {showJson ? 'Hide JSON' : 'Show JSON'}
      </Button>
      {!isNew && (
        <Button variant="success" onClick={onRun} disabled={isRunning}>
          Run
        </Button>
      )}
      <Button onClick={onSave} disabled={isSaving}>
        Save
      </Button>
      <Button variant="secondary" onClick={() => navigate('/')}>
        Close
      </Button>
    </ButtonGroup>
  );
}
