import { createGlobalStyle } from 'styled-components';

export const GlobalStyles = createGlobalStyle`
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
    font-family: ${(props) => props.theme.fonts.body};
    font-size: ${(props) => props.theme.fontSizes.sm};
    color: ${(props) => props.theme.colors.textPrimary};
    background-color: ${(props) => props.theme.colors.background};
    line-height: 1.5;
  }

  a {
    color: ${(props) => props.theme.colors.primary};
    text-decoration: none;
    transition: color ${(props) => props.theme.transitions.fast};

    &:hover {
      color: ${(props) => props.theme.colors.primaryLight};
    }
  }

  code,
  pre {
    font-family: ${(props) => props.theme.fonts.mono};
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
    color: ${(props) => props.theme.colors.textPrimary};
    font-weight: ${(props) => props.theme.fontWeights.semibold};
    line-height: 1.2;
  }

  h1 {
    font-size: ${(props) => props.theme.fontSizes['2xl']};
  }

  h2 {
    font-size: ${(props) => props.theme.fontSizes.xl};
  }

  h3 {
    font-size: ${(props) => props.theme.fontSizes.lg};
  }

  ::selection {
    background-color: ${(props) => props.theme.colors.primary};
    color: ${(props) => props.theme.colors.textPrimary};
  }

  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: ${(props) => props.theme.colors.surface};
  }

  ::-webkit-scrollbar-thumb {
    background: ${(props) => props.theme.colors.border};
    border-radius: ${(props) => props.theme.radii.full};

    &:hover {
      background: ${(props) => props.theme.colors.borderLight};
    }
  }
`;
