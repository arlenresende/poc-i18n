export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Previne o uso de strings literais em JSX',
      category: 'Best Practices',
      recommended: true,
    },
    fixable: null,
    schema: [],
    messages: {
      noLiteralString: 'Strings literais não são permitidas em JSX. Use o hook useTranslate.',
    },
  },

  create(context) {
    return {
      JSXText(node) {
        const text = node.value.trim()
        if (text.length > 0 && !/^\s+$/.test(text)) {
          context.report({
            node,
            messageId: 'noLiteralString',
          })
        }
      },

      JSXAttribute(node) {
        if (
          node.value &&
          node.value.type === 'Literal' &&
          typeof node.value.value === 'string' &&
          !['id', 'className', 'style', 'type', 'name', 'href', 'target', 'alt', 'src'].includes(
            node.name.name,
          )
        ) {
          context.report({
            node,
            messageId: 'noLiteralString',
          })
        }
      },
    }
  },
}
