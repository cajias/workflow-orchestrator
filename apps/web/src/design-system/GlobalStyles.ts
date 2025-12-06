import { createGlobalStyle } from 'styled-components';

import type { Theme } from './theme';

export const GlobalStyles = createGlobalStyle<Record<string, never>>`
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
    font-family: ${(props: { theme: Theme }) => props.theme.fonts.body};
    font-size: ${(props: { theme: Theme }) => props.theme.fontSizes.sm};
    color: ${(props: { theme: Theme }) => props.theme.colors.textPrimary};
    background-color: ${(props: { theme: Theme }) => props.theme.colors.background};
    line-height: 1.5;
  }

  a {
    color: ${(props: { theme: Theme }) => props.theme.colors.primary};
    text-decoration: none;
    transition: color ${(props: { theme: Theme }) => props.theme.transitions.fast};

    &:hover {
      color: ${(props: { theme: Theme }) => props.theme.colors.primaryLight};
    }
  }

  code,
  pre {
    font-family: ${(props: { theme: Theme }) => props.theme.fonts.mono};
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
    color: ${(props: { theme: Theme }) => props.theme.colors.textPrimary};
    font-weight: ${(props: { theme: Theme }) => props.theme.fontWeights.semibold};
    line-height: 1.2;
  }

  h1 {
    font-size: ${(props: { theme: Theme }) => props.theme.fontSizes['2xl']};
  }

  h2 {
    font-size: ${(props: { theme: Theme }) => props.theme.fontSizes.xl};
  }

  h3 {
    font-size: ${(props: { theme: Theme }) => props.theme.fontSizes.lg};
  }

  ::selection {
    background-color: ${(props: { theme: Theme }) => props.theme.colors.primary};
    color: ${(props: { theme: Theme }) => props.theme.colors.textPrimary};
  }

  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: ${(props: { theme: Theme }) => props.theme.colors.surface};
  }

  ::-webkit-scrollbar-thumb {
    background: ${(props: { theme: Theme }) => props.theme.colors.border};
    border-radius: ${(props: { theme: Theme }) => props.theme.radii.full};

    &:hover {
      background: ${(props: { theme: Theme }) => props.theme.colors.borderLight};
    }
  }
`;
