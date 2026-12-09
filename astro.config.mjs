import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import {
  transformerMetaHighlight,
  transformerNotationDiff,
  transformerNotationFocus,
} from '@shikijs/transformers';
import { defineConfig, fontProviders } from 'astro/config';
import { figureCaptions } from './src/plugins/figureCaptions';
import { targetBlank } from './src/plugins/targetBlank';
import { wrapTables } from './src/plugins/wrapTables';

export default defineConfig({
  site: 'https://dsalvagni.com',
  integrations: [mdx(), sitemap()],
  // Projects (/s/) were merged into posts. Keep the old Color Goggles URL working.
  redirects: {
    '/s/color-goggles': '/b/color-goggles/',
  },
  // Self-hosted at build time, with metric-matched fallbacks to limit layout shift.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'IBM Plex Serif',
      cssVariable: '--font-serif',
      weights: [400, 600],
      styles: ['normal', 'italic'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'IBM Plex Mono',
      cssVariable: '--font-mono',
      weights: [400, 600],
      styles: ['normal', 'italic'],
      fallbacks: ['ui-monospace', 'Menlo', 'monospace'],
    },
  ],
  markdown: {
    processor: satteri({
      hastPlugins: [targetBlank('dsalvagni.com'), wrapTables(), figureCaptions()],
    }),
    shikiConfig: {
      theme: 'github-light-default',
      transformers: [
        transformerNotationDiff(),
        transformerNotationFocus(),
        transformerMetaHighlight(),
      ],
      wrap: false,
    },
  },
});
