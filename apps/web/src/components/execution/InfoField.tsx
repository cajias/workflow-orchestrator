import styled from 'styled-components';

import { Label, Text } from '../../design-system';

interface InfoFieldProps {
  label: string;
  value: string;
  mono?: boolean;
}

const Value = styled(Text)<{ $mono?: boolean }>`
  margin-top: ${({ theme }) => theme.spacing.xs};
  font-family: ${({ theme, $mono }) => ($mono ? theme.fonts.mono : theme.fonts.body)};
  font-size: ${({ $mono, theme }) => ($mono ? theme.fontSizes.xs : theme.fontSizes.sm)};
`;

export function InfoField({ label, value, mono = false }: InfoFieldProps) {
  return (
    <div>
      <Label as="h3">{label}</Label>
      <Value $mono={mono}>{value}</Value>
    </div>
  );
}
