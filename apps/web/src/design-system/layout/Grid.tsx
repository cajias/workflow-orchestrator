import styled from 'styled-components';

type Spacing = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface GridProps {
  columns?: number | string;
  gap?: Spacing;
  rowGap?: Spacing;
  columnGap?: Spacing;
}

export const Grid = styled.div<GridProps>`
  display: grid;
  grid-template-columns: ${({ columns = 2 }) =>
    typeof columns === 'number' ? `repeat(${columns}, 1fr)` : columns};
  gap: ${({ theme, gap = 'md' }) => theme.spacing[gap]};
  row-gap: ${({ theme, rowGap, gap = 'md' }) => theme.spacing[rowGap ?? gap]};
  column-gap: ${({ theme, columnGap, gap = 'md' }) => theme.spacing[columnGap ?? gap]};
`;

export const TwoColumnGrid = styled(Grid).attrs({
  columns: 2,
})`
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

export const ThreeColumnGrid = styled(Grid).attrs({
  columns: 3,
})`
  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;
