import type { APIRoute } from 'astro';
import { jalur } from '../lib/jalur';

export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL(jalur('/sitemap-index.xml'), site ?? 'http://localhost:4321').href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
