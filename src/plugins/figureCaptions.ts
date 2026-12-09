import { defineHastPlugin } from 'satteri';

/**
 * Turns a standalone image with a title into a captioned figure:
 *
 *   ![Alt text](/img/photo.jpg "Caption text")
 *
 * becomes `<figure><img alt="Alt text"><figcaption>Caption text</figcaption></figure>`.
 * Images without a title, or sharing a paragraph with other content, are left alone.
 */
export const figureCaptions = () =>
  defineHastPlugin({
    name: 'figure-captions',
    element: {
      filter: ['img'],
      visit(node, ctx) {
        const caption = node.properties.title;
        if (typeof caption !== 'string' || !caption.trim()) return;

        const parent = ctx.parent(node);
        if (!parent || parent.type !== 'element' || parent.tagName !== 'p') return;

        const meaningful = parent.children.filter(
          (child) => !(child.type === 'text' && !child.value.trim()),
        );
        if (meaningful.length !== 1) return;

        const { title: _title, ...imgProps } = node.properties;
        ctx.replaceNode(parent, {
          type: 'element',
          tagName: 'figure',
          properties: {},
          children: [
            { type: 'element', tagName: 'img', properties: imgProps, children: [] },
            {
              type: 'element',
              tagName: 'figcaption',
              properties: {},
              children: [{ type: 'text', value: caption }],
            },
          ],
        });
      },
    },
  });
