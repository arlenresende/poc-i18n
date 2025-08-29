import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-plugin-prettier'
import eslintConfigPrettier from 'eslint-config-prettier'
import { globalIgnores } from 'eslint/config'
import noLiteralStrings from './src/eslint/rules/no-literal-strings.js'
import requireUseTranslate from './src/eslint/rules/require-use-translate.js'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    languageOptions: {
      parser: tseslint.parser, // 👈 garante que TS é entendido
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      prettier,
      'no-literal-strings': {
        rules: {
          'no-literal-strings': noLiteralStrings,
        },
      },
      'require-use-translate': {
        rules: {
          'require-use-translate': requireUseTranslate,
        },
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      ...tseslint.configs.recommended.rules,
      ...reactHooks.configs['recommended-latest'].rules,
      ...reactRefresh.configs.vite.rules,
      ...eslintConfigPrettier.rules,
      'prettier/prettier': 'error', // 👈 Prettier manda na formatação
      'no-literal-strings/no-literal-strings': 'error',
      'require-use-translate/require-use-translate': 'error',
    },
  },
])
