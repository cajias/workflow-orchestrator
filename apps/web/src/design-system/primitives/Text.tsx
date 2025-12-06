import styled, { css } from 'styled-components';

interface TextProps {
  variant?: 'body' | 'small' | 'muted' | 'mono';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  color?: 'primary' | 'secondary' | 'muted' | 'success' | 'warning' | 'error';
}

const colorMap = {
  primary: 'textPrimary',
  secondary: 'textSecondary',
  muted: 'textMuted',
  success: 'success',
  warning: 'warning',
  error: 'error',
} as const;

export const Text = styled.span<TextProps>`
  font-family: ${({ theme, variant }) =>
    variant === 'mono' ? theme.fonts.mono : theme.fonts.body};
  font-size: ${({ theme, variant }) => {
    if (variant === 'small' || variant === 'mono') return theme.fontSizes.xs;
    return theme.fontSizes.sm;
  }};
  font-weight: ${({ theme, weight = 'regular' }) => theme.fontWeights[weight]};
  color: ${({ theme, color = 'primary', variant }) => {
    if (variant === 'muted') return theme.colors.textMuted;
    return theme.colors[colorMap[color]];
  }};
  line-height: 1.5;
`;

export const Heading = styled.h2<{ level?: 1 | 2 | 3 }>`
  font-family: ${({ theme }) => theme.fonts.body};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.textPrimary};
  line-height: 1.2;
  margin: 0;

  ${({ level = 2, theme }) => {
    switch (level) {
      case 1:
        return css`
          font-size: ${theme.fontSizes['2xl']};
        `;
      case 2:
        return css`
          font-size: ${theme.fontSizes.xl};
        `;
      default:
        return css`
          font-size: ${theme.fontSizes.lg};
        `;
    }
  }}
`;

export const Label = styled.label`
  display: block;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

export const ErrorText = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: ${({ theme }) => theme.colors.error};
`;
