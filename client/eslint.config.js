import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

const layers = ['app', 'pages', 'widgets', 'features', 'entities', 'shared']

// Use relative paths inside a slice and import lower layers through their public APIs.
const layerRules = layers.map((layer, index) => ({
  files: [`src/${layer}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [
        {
          group: layers.slice(0, index + 1).map(name => `@/${name}/**`),
          message: 'Use a relative path within this slice or import from a lower layer.',
        },
        {
          regex: '^@/(pages|widgets|features|entities)/[^/]+/',
          message: 'Import from the slice index instead of reaching into its internals.',
        },
      ],
    }],
  },
}))

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  ...layerRules,
])
