export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Requer o uso do hook useTranslate quando há strings literais em JSX',
      category: 'Best Practices',
      recommended: true,
    },
    fixable: 'code',
    schema: [],
    messages: {
      missingImport: 'Importe o hook useTranslate para usar com strings literais em JSX',
      missingHook: 'Declare o hook useTranslate para usar com strings literais em JSX',
      literalString: 'Use o hook translate para a string literal "{{ text }}"',
    },
  },

  create(context) {
    let hasTranslateImport = false
    let hasTranslateDeclaration = false
    let hasJSXLiteralString = false

    return {
      ImportDeclaration(node) {
        if (
          node.source.value === '../i18n/translate' &&
          node.specifiers.some((specifier) => specifier.imported?.name === 'useTranslate')
        ) {
          hasTranslateImport = true
        }
      },

      VariableDeclarator(node) {
        if (
          node.init?.callee?.name === 'useTranslate' ||
          (node.id.type === 'Identifier' && node.id.name === 'translate')
        ) {
          hasTranslateDeclaration = true
        }
      },

      JSXText(node) {
        const text = node.value.trim()
        if (text.length > 0 && !/^\s+$/.test(text)) {
          hasJSXLiteralString = true
          context.report({
            node,
            messageId: 'literalString',
            data: { text },
            fix(fixer) {
              const key = text.toLowerCase().replace(/\s+/g, '_')
              return fixer.replaceText(node, `{translate('${key}')}`)
            },
          })
        }
      },

      'Program:exit'() {
        if (hasJSXLiteralString) {
          if (!hasTranslateImport) {
            context.report({
              loc: { line: 1, column: 0 },
              messageId: 'missingImport',
              fix(fixer) {
                return fixer.insertTextBefore(
                  context.getSourceCode().ast.body[0],
                  "import { useTranslate } from '../i18n/translate'\n\n",
                )
              },
            })
          }

          if (!hasTranslateDeclaration) {
            context.report({
              loc: { line: 1, column: 0 },
              messageId: 'missingHook',
              fix(fixer) {
                const sourceCode = context.getSourceCode()
                const functionBody = sourceCode.ast.body.find(
                  (node) =>
                    node.type === 'ExportDefaultDeclaration' || node.type === 'FunctionDeclaration',
                )

                if (functionBody) {
                  return fixer.insertTextAfter(
                    functionBody.declaration?.body?.body[0] || functionBody.body.body[0],
                    '\n  const translate = useTranslate()',
                  )
                }
                return null
              },
            })
          }
        }
      },
    }
  },
}
