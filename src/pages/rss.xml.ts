import { getPosts, isWithered } from '@/lib/posts';
import { SITE } from '@/lib/site';
import { getContainerRenderer as mdxRenderer } from '@astrojs/mdx/container-renderer';
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { render } from 'astro:content';

/**
 * Feed readers ignore page CSS and JS, and resolve relative URLs unreliably.
 * Drop <style>/<script> blocks emitted by components and make root-relative
 * src/href/srcset/poster URLs absolute.
 */
function toFeedHtml(html: string, site: URL): string {
  return html
    .replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/\s(?:data-astro-[\w-]+)(?:="[^"]*")?/g, '')
    .replace(
      /\b(src|href|poster)="(\/(?!\/)[^"]*)"/g,
      (_, attr, path) => `${attr}="${new URL(path, site)}"`,
    )
    .replace(
      /\bsrcset="([^"]*)"/g,
      (_, value: string) =>
        `srcset="${
          value.replace(
            /(^|,\s*)(\/(?!\/)[^\s,]+)/g,
            (_m, sep, path) => `${sep}${new URL(path, site)}`,
          )
        }"`,
    );
}

export async function GET(context: APIContext) {
  const site = context.site!;
  const posts = (await getPosts()).filter((post) => !isWithered(post));

  // Renders each post body, MDX components included, to static HTML.
  const container = await AstroContainer.create({
    renderers: await loadRenderers([mdxRenderer()]),
  });

  const items = await Promise.all(
    posts.map(async (post) => {
      const { Content } = await render(post);
      const html = await container.renderToString(Content);
      return {
        title: post.data.title,
        description: post.data.description,
        pubDate: post.data.pubDate,
        link: `/b/${post.id}/`,
        content: toFeedHtml(html, site),
      };
    }),
  );

  const feedUrl = new URL('rss.xml', site);
  // Latest publish or update date, so the value only changes when content does.
  const lastBuildDate = new Date(
    Math.max(0, ...posts.map((post) => (post.data.modDate ?? post.data.pubDate).valueOf())),
  );

  return rss({
    title: SITE.title,
    description: SITE.description,
    site,
    items,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    customData: [
      `<language>en</language>`,
      `<lastBuildDate>${lastBuildDate.toUTCString()}</lastBuildDate>`,
      `<atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>`,
    ].join(''),
  });
}
