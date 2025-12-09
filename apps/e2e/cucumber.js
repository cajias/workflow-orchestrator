module.exports = {
  default: {
    requireModule: ['ts-node/register'],
    require: [
      'support/docker-hooks.ts', // Must be first - sets up Docker Compose
      'support/**/*.ts',
      'step-definitions/**/*.ts',
    ],
    paths: ['features/**/*.feature'],
    format: ['progress-bar', 'html:reports/cucumber-report.html'],
    formatOptions: {
      snippetInterface: 'async-await',
    },
    publishQuiet: true,
  },
};
