import config from '@lint-configs/eslint-config/flat';

export default [
  ...config,
  {
    ignores: [
      'node_modules/**',
      '.nx/**',
      'dist/**',
      '**/dist/**',
      'tmp/**',
      '*.config.mjs',
      '*.config.js',
    ],
  },
  {
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.base.json', './packages/*/tsconfig.json'],
      },
    },
  },
];
