import { DOC_NAVIGATION } from '@/lib/docs/docs-data';
import { sitePages } from '@/lib/site-metadata';
import { siteUrl } from '@/lib/release';

export function GET() {
  const paths = [
    ...Object.keys(sitePages),
    ...DOC_NAVIGATION.flatMap(({ items }) => items.map(({ slug }) => `/docs/${slug}`)),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((path) => `  <url><loc>${new URL(path, siteUrl).href}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
}
