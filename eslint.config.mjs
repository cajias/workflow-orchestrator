import js from '@eslint/js';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import prettierConfig from 'eslint-config-prettier';
import prettierPlugin from 'eslint-plugin-prettier';
import importPlugin from 'eslint-plugin-import';
import sonarjsPlugin from 'eslint-plugin-sonarjs';
import noOnlyTestsPlugin from 'eslint-plugin-no-only-tests';
import securityPlugin from 'eslint-plugin-security';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import jsxA11yPlugin from 'eslint-plugin-jsx-a11y';

export default [
  {
    ignores: ['node_modules/**', '.nx/**', 'dist/**', '**/dist/**', 'tmp/**'],
  },
  {
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
  },
  js.configs.recommended,
  // CommonJS config files
  {
    files: ['**/*.js'],
    languageOptions: {
      globals: {
        module: 'readonly',
        require: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
      },
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        project: [
          './tsconfig.base.json',
          './apps/*/tsconfig.app.json',
          './apps/*/tsconfig.json',
          './libs/*/tsconfig.lib.json',
        ],
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        console: 'readonly',
        process: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        module: 'readonly',
        require: 'readonly',
        Buffer: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      prettier: prettierPlugin,
      import: importPlugin,
      sonarjs: sonarjsPlugin,
      'no-only-tests': noOnlyTestsPlugin,
      security: securityPlugin,
    },
    rules: {
      ...tsPlugin.configs['recommended'].rules,
      ...tsPlugin.configs['recommended-requiring-type-checking'].rules,
      ...sonarjsPlugin.configs.recommended.rules,
      ...securityPlugin.configs.recommended.rules,
      'sonarjs/todo-tag': 'warn',
      'prettier/prettier': 'error',
      'no-console': 'warn',
      'no-debugger': 'error',
      'no-only-tests/no-only-tests': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-explicit-any': 'error',
      'import/order': ['error', { 'newlines-between': 'always' }],
      complexity: ['error', 10],
      'max-lines-per-function': ['warn', 50],
      // Disable no-undef for TypeScript files - TypeScript compiler handles this better
      // See: https://typescript-eslint.io/linting/troubleshooting/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
      'no-undef': 'off',
    },
  },
  prettierConfig,
  // Browser environment - web app
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    languageOptions: {
      globals: {
        window: 'readonly',
        document: 'readonly',
        WebSocket: 'readonly',
        React: 'readonly',
        fetch: 'readonly',
        RequestInit: 'readonly',
        confirm: 'readonly',
        HTMLDivElement: 'readonly',
        HTMLInputElement: 'readonly',
        HTMLSelectElement: 'readonly',
        HTMLTextAreaElement: 'readonly',
        MouseEvent: 'readonly',
        KeyboardEvent: 'readonly',
        Node: 'readonly',
      },
    },
    plugins: {
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
      'jsx-a11y': jsxA11yPlugin,
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      // React hooks rules (critical for correctness)
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      // Accessibility rules
      ...jsxA11yPlugin.configs.recommended.rules,
      // Disable object-injection for typed theme/style objects (false positives)
      'security/detect-object-injection': 'off',
      // Disable no-undef for TypeScript files - TypeScript compiler handles this better
      'no-undef': 'off',
      // Relax type checking for React components (React types cause false positives)
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      // Temporarily relaxed rules (to be re-enabled one by one)
      'max-lines-per-function': ['warn', { max: 50, skipBlankLines: true, skipComments: true }],
      'sonarjs/prefer-read-only-props': 'off',
      'sonarjs/no-nested-conditional': 'off',
      'sonarjs/pseudo-random': 'off',
      'sonarjs/function-return-type': 'off',
      'sonarjs/deprecation': 'off', // parentNode is React Flow API, not deprecated
      'sonarjs/cognitive-complexity': ['warn', 20],
      '@typescript-eslint/no-floating-promises': 'off',
      '@typescript-eslint/no-misused-promises': 'off',
      'no-console': 'off',
      complexity: ['error', 15],
    },
  },
  // Backend apps - relax type checking for dynamic types
  {
    files: ['apps/agent-runtime/**/*.ts', 'apps/api/**/*.ts', 'apps/orchestrator/**/*.ts'],
    languageOptions: {
      globals: {
        Bun: 'readonly',
        Response: 'readonly',
        WebSocket: 'readonly',
      },
    },
    rules: {
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
    },
  },
  // Relax rules for e2e tests
  {
    files: ['apps/e2e/**/*.ts'],
    rules: {
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
    },
  },
  // Relax type checking for agent-client (third-party WebSocket libraries contain any)
  {
    files: ['libs/agent-client/**/*.ts'],
    rules: {
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-redundant-type-constituents': 'off',
    },
  },
  // Test files - relax rules for test patterns
  {
    files: ['**/*.test.ts', '**/*.test.tsx', '**/__tests__/**/*.ts', '**/__tests__/**/*.tsx'],
    languageOptions: {
      globals: {
        describe: 'readonly',
        it: 'readonly',
        expect: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
        beforeAll: 'readonly',
        afterAll: 'readonly',
        vi: 'readonly',
        jest: 'readonly',
        globalThis: 'readonly',
      },
    },
    rules: {
      // Disable nested functions rule - describe/it nesting is standard in tests
      'sonarjs/no-nested-functions': 'off',
      // Disable max lines per function for tests
      'max-lines-per-function': 'off',
      // Allow unbound methods in test assertions
      '@typescript-eslint/unbound-method': 'off',
      // Allow require-await for mock functions
      '@typescript-eslint/require-await': 'off',
    },
  },
];
