import { type CollectionEntry, getCollection } from 'astro:content';

export type Post = CollectionEntry<'blog'>;
export type PostStatus = Post['data']['status'];

/**
 * Blog posts, newest first. Drafts are excluded unless `drafts` is true, which
 * the post routes use in dev so draft pages (like the typography test) render
 * locally without ever reaching lists, RSS, or the production build.
 */
export async function getPosts({ drafts = false } = {}): Promise<Post[]> {
  const posts = await getCollection('blog', (post) => drafts || !post.data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export const isWithered = (post: Post) => post.data.status === 'withered';

export const isStarred = (post: Post) => post.data.starred;

export const STATUS_DESCRIPTIONS: Record<PostStatus, string> = {
  seed: 'Early draft, rough idea',
  growing: 'Has substance, still evolving',
  evergreen: 'Finished, stands on its own',
  withered: 'Outdated, may no longer be accurate',
};
