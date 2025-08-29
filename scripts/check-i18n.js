#!/usr/bin/env node

import { ESLint } from 'eslint'
import process from 'process'

async function main() {
  const eslint = new ESLint()
  const results = await eslint.lintFiles(['src/**/*.{js,jsx,ts,tsx}'])

  const i18nErrors = results.reduce((count, result) => {
    const i18nViolations = result.messages.filter(
      (msg) =>
        msg.ruleId === 'no-literal-strings/no-literal-strings' ||
        msg.ruleId === 'require-use-translate/require-use-translate',
    )
    return count + i18nViolations.length
  }, 0)

  if (i18nErrors > 0) {
    console.error(`❌ Found ${i18nErrors} untranslated string(s)`)
    process.exit(1)
  } else {
    console.log('✅ All strings are properly translated')
    process.exit(0)
  }
}

main().catch((error) => {
  console.error('Error:', error)
  process.exit(1)
})
