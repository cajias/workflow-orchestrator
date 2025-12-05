import { createGlobalStyle, type DefaultTheme } from 'styled-components';

export const GlobalStyles = createGlobalStyle<{ theme: DefaultTheme }>`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html {
    font-size: 16px;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  body {
    font-family: ${({ theme }: { theme: DefaultTheme }) => theme.fonts.body};
    font-size: ${({ theme }: { theme: DefaultTheme }) => theme.fontSizes.sm};
    color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.textPrimary};
    background-color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.background};
    line-height: 1.5;
  }

  a {
    color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.primary};
    text-decoration: none;
    transition: color ${({ theme }: { theme: DefaultTheme }) => theme.transitions.fast};

    &:hover {
      color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.primaryLight};
    }
  }

  code,
  pre {
    font-family: ${({ theme }: { theme: DefaultTheme }) => theme.fonts.mono};
  }

  button {
    font-family: inherit;
    cursor: pointer;
  }

  input,
  textarea,
  select {
    font-family: inherit;
  }

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.textPrimary};
    font-weight: ${({ theme }: { theme: DefaultTheme }) => theme.fontWeights.semibold};
    line-height: 1.2;
  }

  h1 {
    font-size: ${({ theme }: { theme: DefaultTheme }) => theme.fontSizes['2xl']};
  }

  h2 {
    font-size: ${({ theme }: { theme: DefaultTheme }) => theme.fontSizes.xl};
  }

  h3 {
    font-size: ${({ theme }: { theme: DefaultTheme }) => theme.fontSizes.lg};
  }

  ::selection {
    background-color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.primary};
    color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.textPrimary};
  }

  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: ${({ theme }: { theme: DefaultTheme }) => theme.colors.surface};
  }

  ::-webkit-scrollbar-thumb {
    background: ${({ theme }: { theme: DefaultTheme }) => theme.colors.border};
    border-radius: ${({ theme }: { theme: DefaultTheme }) => theme.radii.full};

    &:hover {
      background: ${({ theme }: { theme: DefaultTheme }) => theme.colors.borderLight};
    }
  }
`;
