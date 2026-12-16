import type { APIRoute } from 'astro';
import { sitemapUrls } from '@/lib/sitemap';

export const GET: APIRoute = () =>
  new Response(sitemapUrls.join('\n') + '\n', {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
