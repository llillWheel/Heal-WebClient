import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // routeTree.gen.ts is regenerated on every build and is not ours to fix.
  // Linting it produces noise that can never be actioned.
  globalIgnores(['dist', 'src/routeTree.gen.ts', 'public/mockServiceWorker.js']),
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
  {
    // Route files export `Route` alongside a non-exported component, which the
    // rule flags. It's a false positive here: `autoCodeSplitting` extracts the
    // component into its own module, so fast refresh works regardless.
    files: ['src/routes/**/*.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    // Vendored shadcn components, copied in by the CLI rather than authored
    // here. They export cva variants and context hooks next to the component,
    // which isn't ours to restructure. Keep your own components outside `ui/`
    // so they stay covered by the rule.
    files: ['src/components/ui/**/*.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
])
