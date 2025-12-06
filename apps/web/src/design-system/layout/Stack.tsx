import styled, { css } from 'styled-components';

type Spacing = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
type Align = 'start' | 'center' | 'end' | 'stretch';

interface StackProps {
  gap?: Spacing;
  align?: Align;
}

interface RowProps {
  gap?: Spacing;
  align?: Align;
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  wrap?: boolean;
}

const alignMap = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch',
};

const justifyMap = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
};

export const Stack = styled.div<StackProps>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme, gap = 'md' }) => theme.spacing[gap]};
  align-items: ${({ align = 'stretch' }) => alignMap[align]};
`;

export const Row = styled.div<RowProps>`
  display: flex;
  flex-direction: row;
  gap: ${({ theme, gap = 'md' }) => theme.spacing[gap]};
  align-items: ${({ align = 'center' }) => alignMap[align]};
  justify-content: ${({ justify = 'start' }) => justifyMap[justify]};
  ${({ wrap }) =>
    wrap &&
    css`
      flex-wrap: wrap;
    `}
`;

export const Spacer = styled.div`
  flex: 1;
`;

export const Divider = styled.hr`
  border: none;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  margin: ${({ theme }) => theme.spacing.md} 0;
`;
