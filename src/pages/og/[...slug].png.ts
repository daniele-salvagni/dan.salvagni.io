import { formatDate } from '@/lib/format';
import { renderOgImage } from '@/lib/og';
import { getPosts, type Post } from '@/lib/posts';
import type { APIRoute, GetStaticPaths } from 'astro';

/** One share image per post, at /og/<slug>.png. */
export const getStaticPaths = (async () => {
  const posts = await getPosts({ drafts: import.meta.env.DEV });
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const { post } = props as { post: Post };
  return renderOgImage({ title: post.data.title, footer: formatDate(post.data.pubDate) });
};
