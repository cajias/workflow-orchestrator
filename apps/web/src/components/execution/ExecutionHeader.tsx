import { useNavigate } from 'react-router-dom';
import styled, { type DefaultTheme } from 'styled-components';

import { Button, Heading, Row, Text } from '../../design-system';

interface ExecutionHeaderProps {
  workflowName: string;
  isRunning: boolean;
  onCancel: () => void;
  isCancelling: boolean;
}

const HeaderWrapper = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.xl};
`;

const Subtitle = styled(Text)`
  margin-top: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.sm};
`;

export function ExecutionHeader({
  workflowName,
  isRunning,
  onCancel,
  isCancelling,
}: ExecutionHeaderProps) {
  const navigate = useNavigate();

  return (
    <HeaderWrapper>
      <div>
        <Heading level={1}>{workflowName}</Heading>
        <Subtitle color="secondary">Execution Details</Subtitle>
      </div>
      <Row gap="sm">
        {isRunning && (
          <Button variant="danger" onClick={onCancel} disabled={isCancelling}>
            Cancel
          </Button>
        )}
        <Button variant="secondary" onClick={() => navigate('/')}>
          Back to Dashboard
        </Button>
      </Row>
    </HeaderWrapper>
  );
}
