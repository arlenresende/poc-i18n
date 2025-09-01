/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Prevent direct usage of fetch or axios outside of /src/lib/http',
      category: 'Best Practices',
      recommended: true,
    },
    schema: [],
    messages: {
      noDirectApiCall:
        'Direct usage of {{ api }} is not allowed. Use the HTTP client from /src/lib/http instead.',
    },
  },

  create(context) {
    const isInHttpLib = (filename) => {
      return filename.includes('/src/lib/http/');
    };

    return {
      ImportDeclaration(node) {
        const filename = context.getFilename();

        if (isInHttpLib(filename)) {
          return;
        }

        if (node.source.value === 'axios') {
          context.report({
            node,
            messageId: 'noDirectApiCall',
            data: { api: 'axios' },
          });
        }
      },

      CallExpression(node) {
        const filename = context.getFilename();

        if (isInHttpLib(filename)) {
          return;
        }

        if (
          node.callee.type === 'Identifier' &&
          node.callee.name === 'fetch'
        ) {
          context.report({
            node,
            messageId: 'noDirectApiCall',
            data: { api: 'fetch' },
          });
        }
      },
    };
  },
};