import styled from 'styled-components';

import { Spinner, Text } from '../../design-system';

interface LoadingStateProps {
  message?: string;
}

const Wrapper = styled.div`
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.background};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.md};
`;

export function LoadingState({ message = 'Loading...' }: LoadingStateProps) {
  return (
    <Wrapper>
      <Spinner size="lg" />
      <Text color="muted">{message}</Text>
    </Wrapper>
  );
}
