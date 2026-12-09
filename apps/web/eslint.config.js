import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import { structureRules } from './eslint/structure-rules.js'

const COMPONENT_FOLDERS = [
  'src/**/components/**/*.tsx',
  'src/**/skeletons/**/*.tsx',
  'src/**/pages/**/*.tsx',
  'src/**/design-system/**/*.tsx',
]
const STRUCTURE_LEVEL = 'error'

export default tseslint.config(
  { ignores: ['dist', '.agents', '.claude', '.opencode'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
  },
  {
    files: COMPONENT_FOLDERS,
    plugins: { structure: structureRules },
    rules: { 'structure/one-component-per-file': STRUCTURE_LEVEL },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [...COMPONENT_FOLDERS, 'src/**/types/**', 'src/**/*.test.{ts,tsx}'],
    plugins: { structure: structureRules },
    rules: { 'structure/types-in-types-folder': STRUCTURE_LEVEL },
  },
)
