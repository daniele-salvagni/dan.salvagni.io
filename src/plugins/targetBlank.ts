import { defineHastPlugin } from 'satteri';

/**
 * Opens links to other sites in a new tab. A link counts as external when its
 * host differs from `domain` and isn't a subdomain of it.
 */
export const targetBlank = (domain: string) =>
  defineHastPlugin({
    name: 'target-blank',
    element: {
      filter: ['a'],
      visit(node, ctx) {
        const href = node.properties.href;
        if (typeof href !== 'string' || !/^https?:\/\//.test(href)) return;

        let host: string;
        try {
          host = new URL(href).hostname;
        } catch {
          return;
        }
        if (host === domain || host.endsWith(`.${domain}`)) return;

        ctx.setProperty(node, 'target', '_blank');
        ctx.setProperty(node, 'rel', ['noopener']);
      },
    },
  });
