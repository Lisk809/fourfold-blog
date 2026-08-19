import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../lib/site';

export const GET: APIRoute = async ({ site }) => {
  const posts = (await getCollection('posts')).filter((p) => p.data.category !== 'snippet').sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
  const origin = site?.toString().replace(/\/$/, '') ?? SITE.url;

  const items = posts
    .map(
      (p) => `
  <item>
    <title>${escapeXml(p.data.title)}</title>
    <link>${origin}/${p.data.category}/${p.id}</link>
    <guid>${origin}/${p.data.category}/${p.id}</guid>
    <pubDate>${p.data.date.toUTCString()}</pubDate>
    <description>${escapeXml(p.data.description)}</description>
  </item>`,
    )
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(SITE.name)}</title>
    <link>${origin}</link>
    <description>${escapeXml(SITE.description)}</description>
    <language>zh-cn</language>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};

function escapeXml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}
