import { renderOgImage } from '@/lib/og';
import { SITE } from '@/lib/site';
import type { APIRoute } from 'astro';

/** Share image for pages without their own: home, posts list, notes. */
export const GET: APIRoute = () =>
  renderOgImage({ title: SITE.title, subtitle: SITE.description, footer: 'posts and notes' });
