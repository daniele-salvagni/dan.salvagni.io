import { defineHastPlugin } from 'satteri';

/**
 * Wraps every table in `div.table-wrap` so wide tables scroll horizontally
 * on small screens instead of breaking the page layout.
 */
export const wrapTables = () =>
  defineHastPlugin({
    name: 'wrap-tables',
    element: {
      filter: ['table'],
      visit(node, ctx) {
        ctx.wrapNode(node, {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-wrap'] },
          children: [],
        });
      },
    },
  });
