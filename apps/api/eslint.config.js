const fs = require('node:fs')
const js = require('@eslint/js')
const boundaries = require('eslint-plugin-boundaries')
const globals = require('globals')
const tseslint = require('typescript-eslint')

const MODULE_FOLDERS = ['domain', 'ports', 'application', 'adapters', 'http']
const EXTERNAL = { to: { module: { origin: ['external', 'core'] } } }
const allowTo = (types) => ({ to: { element: { types } } })
const MODULES = fs.readdirSync(`${__dirname}/src/modules`)

const moduleImportRules = (module, { allowModuleFiles }) => ({
  'no-restricted-imports': [
    'error',
    {
      paths: [{ name: `@/modules/${module}`, message: 'Inside a module, import its files directly' }],
      patterns: [
        { group: ['@/modules/*/*/**', `!@/modules/${module}/**`], message: 'Import other modules through their index: @/modules/<module>' },
        ...(allowModuleFiles
          ? []
          : [{ group: ['@/modules/*/*.module'], message: 'Only module files and the bootstrap import *.module files' }]),
      ],
    },
  ],
})

const importRulesFor = (module) => [
  { files: [`src/modules/${module}/*.ts`], rules: moduleImportRules(module, { allowModuleFiles: true }) },
  { files: [`src/modules/${module}/*/**/*.ts`], rules: moduleImportRules(module, { allowModuleFiles: false }) },
]

module.exports = tseslint.config(
  { ignores: ['dist', 'eslint.config.js', '.agents', '.claude', '.opencode'] },
  {
    files: ['src/**/*.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: globals.node },
    plugins: { boundaries },
    settings: {
      'import/resolver': { typescript: true },
      'boundaries/elements': [
        ...MODULE_FOLDERS.map((folder) => ({ type: folder, pattern: `src/modules/*/${folder}`, capture: ['module'] })),
        { type: 'wiring', pattern: 'src/modules/*', capture: ['module'] },
        { type: 'core', pattern: 'src/core' },
        { type: 'config', pattern: 'src/config' },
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
            { from: { element: { type: 'domain' } }, allow: allowTo(['domain', 'wiring', 'core']) },
            { from: { element: { type: 'ports' } }, allow: allowTo(['domain', 'ports', 'wiring', 'core']) },
            {
              from: { element: { type: 'application' } },
              allow: [
                allowTo(['domain', 'ports', 'application', 'wiring', 'core']),
                { to: { module: { origin: 'external', source: '@nestjs/common' } } },
              ],
            },
            {
              from: { element: { type: 'http' } },
              allow: [allowTo(['domain', 'ports', 'application', 'http', 'wiring', 'core', 'config']), EXTERNAL],
            },
            {
              from: { element: { types: ['adapters', 'wiring', 'bootstrap'] } },
              allow: [allowTo(['domain', 'ports', 'application', 'adapters', 'http', 'wiring', 'core', 'config', 'bootstrap']), EXTERNAL],
            },
            { from: { element: { types: ['core', 'config'] } }, allow: [allowTo(['core', 'config']), EXTERNAL] },
          ],
        },
      ],
      'boundaries/no-unknown-files': 'error',
    },
  },
  ...MODULES.flatMap(importRulesFor),
)
