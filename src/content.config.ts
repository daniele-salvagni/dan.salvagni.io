import { glob } from 'astro/loaders';
import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  loader: glob({ pattern: ['*.md', '*.mdx'], base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    modDate: z.coerce.date().optional(),
    author: z.string().optional(),
    emoji: z.string().optional(),
    // Starred posts are highlighted in post lists.
    starred: z.boolean().default(false),
    issue: z.number().optional(),
    status: z.enum(['seed', 'growing', 'evergreen', 'withered']).default('evergreen'),
    // Drafts render only in dev (see getPosts in src/lib/posts.ts).
    draft: z.boolean().default(false),
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: ['*.md', '*.mdx'], base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
});

export const collections = { blog, notes };
