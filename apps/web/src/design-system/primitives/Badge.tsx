import styled, { css } from 'styled-components';

type BadgeStatus = 'completed' | 'running' | 'failed' | 'pending' | 'cancelled';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  status?: BadgeStatus;
  size?: BadgeSize;
}

const statusStyles = {
  completed: css`
    background-color: ${({ theme }) => theme.colors.successLight};
    color: ${({ theme }) => theme.colors.successDark};
  `,
  running: css`
    background-color: #dbeafe;
    color: #1e40af;
  `,
  failed: css`
    background-color: ${({ theme }) => theme.colors.errorLight};
    color: ${({ theme }) => theme.colors.errorDark};
  `,
  pending: css`
    background-color: ${({ theme }) => theme.colors.warningLight};
    color: ${({ theme }) => theme.colors.warningDark};
  `,
  cancelled: css`
    background-color: #f3f4f6;
    color: #374151;
  `,
};

const sizeStyles = {
  sm: css`
    height: 20px;
    padding: 0 8px;
    font-size: 11px;
  `,
  md: css`
    height: 24px;
    padding: 0 10px;
    font-size: 12px;
  `,
};

export const Badge = styled.span<BadgeProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.radii.full};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  text-transform: capitalize;
  white-space: nowrap;

  ${({ size = 'md' }) => sizeStyles[size]}
  ${({ status = 'pending' }) => statusStyles[status]}
`;
