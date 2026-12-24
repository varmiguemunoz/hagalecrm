const fs = require('node:fs')
const js = require('@eslint/js')
const boundaries = require('eslint-plugin-boundaries')
const globals = require('globals')
const tseslint = require('typescript-eslint')

const PURE_FOLDERS = ['entities', 'types', 'helpers', 'errors', 'events']
const DATA_FOLDERS = ['repositories', 'schemas', 'mappers']
const OTHER_FOLDERS = ['controllers', 'services', 'responses', 'guards', 'decorators', 'clients', 'subscribers']
const MODULE_FOLDERS = [...PURE_FOLDERS, ...DATA_FOLDERS, ...OTHER_FOLDERS]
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
        {
          group: ['@/core/email/**', '@/core/whatsapp/**'],
          message: 'Modules publish events with EventOutbox; only core/notifications sends emails and WhatsApp messages',
        },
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
    files: ['src/**/*.{ts,tsx}'],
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
            { from: { element: { type: 'entities' } }, allow: allowTo([...PURE_FOLDERS, 'wiring', 'core']) },
            {
              from: { element: { types: ['types', 'helpers', 'errors', 'events'] } },
              allow: [allowTo([...PURE_FOLDERS, ...DATA_FOLDERS, 'services', 'wiring', 'core']), EXTERNAL],
            },
            {
              from: { element: { type: 'controllers' } },
              allow: [allowTo([...PURE_FOLDERS, ...OTHER_FOLDERS, 'wiring', 'core', 'config']), EXTERNAL],
            },
            {
              from: {
                element: {
                  types: [
                    ...DATA_FOLDERS,
                    'services',
                    'responses',
                    'guards',
                    'decorators',
                    'clients',
                    'subscribers',
                    'wiring',
                    'bootstrap',
                  ],
                },
              },
              allow: [allowTo([...MODULE_FOLDERS, 'wiring', 'core', 'config', 'bootstrap']), EXTERNAL],
            },
            { from: { element: { types: ['core', 'config'] } }, allow: [allowTo(['core', 'config']), EXTERNAL] },
          ],
        },
      ],
      'boundaries/no-unknown-files': 'error',
    },
  },
  ...MODULES.flatMap(importRulesFor),
  {
    files: ['src/core/email/templates/*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/core/*/templates/**'],
              message: 'Templates never import each other: share components in core/email/components and texts in core/email/data',
            },
          ],
        },
      ],
    },
  },
)
