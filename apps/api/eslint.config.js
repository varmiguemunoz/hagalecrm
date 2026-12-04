const js = require('@eslint/js')
const boundaries = require('eslint-plugin-boundaries')
const globals = require('globals')
const tseslint = require('typescript-eslint')

const layers = {
  domain: ['src/modules/*/domain', 'src/shared/domain'],
  application: ['src/modules/*/application'],
  infrastructure: ['src/modules/*/infrastructure', 'src/shared/infrastructure'],
}

module.exports = tseslint.config(
  { ignores: ['dist', 'eslint.config.js', 'vitest.config.mts', 'vitest.e2e.config.mts', '.agents', '.claude', '.opencode'] },
  {
    files: ['src/**/*.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: globals.node },
    plugins: { boundaries },
    settings: {
      'import/resolver': { typescript: true },
      'boundaries/elements': [
        ...layers.domain.map((pattern) => ({ type: 'domain', pattern })),
        ...layers.application.map((pattern) => ({ type: 'application', pattern })),
        ...layers.infrastructure.map((pattern) => ({ type: 'infrastructure', pattern })),
        { type: 'bootstrap', pattern: 'src' },
      ],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          checkAllOrigins: true,
          default: 'disallow',
          policies: [
            { from: { element: { type: 'domain' } }, allow: { to: { element: { type: 'domain' } } } },
            { from: { element: { type: 'application' } }, allow: { to: { element: { types: ['domain', 'application'] } } } },
            {
              from: { element: { types: ['infrastructure', 'bootstrap'] } },
              allow: [
                { to: { element: { types: ['domain', 'application', 'infrastructure', 'bootstrap'] } } },
                { to: { module: { origin: ['external', 'core'] } } },
              ],
            },
          ],
        },
      ],
      'boundaries/no-unknown-files': 'error',
    },
  },
  {
    files: ['test/**/*.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: globals.node },
  },
)
