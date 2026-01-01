import config from '@lint-configs/eslint-config/flat';

export default [
  ...config,
  {
    ignores: ['node_modules/**', '.nx/**', 'dist/**', '**/dist/**', 'tmp/**'],
  },
  {
    languageOptions: {
      parserOptions: {
        project: [
          './tsconfig.base.json',
          './apps/*/tsconfig.app.json',
          './apps/*/tsconfig.json',
          './libs/*/tsconfig.lib.json',
          './packages/*/tsconfig.json',
        ],
      },
    },
  },
  // Backend apps - relax type checking for dynamic types
  {
    files: [
      'apps/agent-runtime/**/*.ts',
      'apps/api/**/*.ts',
      'apps/orchestrator/**/*.ts',
    ],
    rules: {
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
    },
  },
  // Relax type checking for agent-client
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
];
