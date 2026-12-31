/** Lets phones and browsers show a proper icon and name when the site is saved to a home screen. */
import type { APIRoute } from 'astro';
import { site } from '../data/site';

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: `${site.name}, ${site.role.toLowerCase()}`,
      short_name: site.name,
      start_url: '/',
      display: 'browser',
      background_color: '#07060f',
      theme_color: '#07060f',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
