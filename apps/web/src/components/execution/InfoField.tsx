import styled, { type DefaultTheme } from 'styled-components';

import { Label, Text } from '../../design-system';

interface InfoFieldProps {
  label: string;
  value: string;
  mono?: boolean;
}

const Value = styled(Text)<{ $mono?: boolean }>`
  margin-top: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.xs};
  font-family: ${({ theme, $mono }: { theme: DefaultTheme; $mono?: boolean }) =>
    $mono ? theme.fonts.mono : theme.fonts.body};
  font-size: ${({ $mono, theme }: { theme: DefaultTheme; $mono?: boolean }) =>
    $mono ? theme.fontSizes.xs : theme.fontSizes.sm};
`;

export function InfoField({ label, value, mono = false }: InfoFieldProps) {
  return (
    <div>
      <Label as="h3">{label}</Label>
      <Value $mono={mono}>{value}</Value>
    </div>
  );
}
