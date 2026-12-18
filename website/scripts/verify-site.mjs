import assert from 'node:assert/strict';

const origin = new URL(process.argv[2] || 'http://127.0.0.1:3210');
const canonicalOrigin = 'https://toastory.tashanto.com';
const request = (path, options) => fetch(new URL(path, origin), {
  redirect: 'manual', signal: AbortSignal.timeout(20_000), ...options,
});
const errors = [];
const pages = new Map();
const headings = new Set();
const requiredRoutes = ['/', '/docs', '/features', '/packages', '/playground', '/themes'];

function validate(condition, message) {
  if (!condition) errors.push(message);
}

async function read(path) {
  const response = await request(path);
  assert.equal(response.status, 200, path);
  return response.text();
}

const sitemap = await read('/sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url));
assert.ok(urls.length >= 50, 'Sitemap includes the website and Docs');
assert.equal(new Set(urls.map(({ href }) => href)).size, urls.length);
assert.ok(urls.every(({ origin }) => origin === canonicalOrigin));
assert.ok(requiredRoutes.every((path) => urls.some(({ pathname }) => pathname === path)));
const robots = await read('/robots.txt');
assert.match(robots, /User-agent: \*\r?\nAllow: \//);
assert.ok(robots.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`));

for (let offset = 0; offset < urls.length; offset += 8) {
  await Promise.all(urls.slice(offset, offset + 8).map(async (url) => {
    const path = url.pathname;
    const response = await request(path);
    validate(response.status === 200, `${path} responds ${response.status}`);
    const html = await response.text();
    pages.set(path, html);
    const head = html.split('</head>', 1)[0];
    const preferred = path === '/' ? url.origin : url.href;
    validate(head.includes(`rel="canonical" href="${preferred}"`) || head.includes(`rel="canonical" href="${url.href}"`), `${path} has the wrong canonical URL`);
    validate(head.includes(`property="og:url" content="${preferred}"`) || head.includes(`property="og:url" content="${url.href}"`), `${path} has the wrong Open Graph URL`);
    validate(/name="description" content="[^"]+"/.test(head), `${path} has no meta description`);
    validate(!/name="robots" content="[^"]*noindex/.test(head), `${path} is marked noindex`);
    validate((html.match(/<h1[\s>]/g) || []).length === 1, `${path} must have one page heading`);
    validate((html.match(/<main[\s>]/g) || []).length === 1 && html.includes('id="main-content"'), `${path} must have one reachable main landmark`);
    const title = head.match(/<title>(.*?)<\/title>/)?.[1];
    validate(title && !headings.has(title), `${path} has a missing or duplicate page title`);
    headings.add(title);
  }));
}

const missing = await request('/docs/does-not-exist');
assert.equal(missing.status, 404, 'Unknown docs return HTTP 404');
assert.match(await missing.text(), /name="robots" content="noindex/);
const registries = ['npmjs.com', 'pub.dev', 'packagist.org', 'pypi.org'];
for (const registry of registries) {
  validate(pages.get('/packages').includes(registry), `Package directory misses ${registry}`);
}
const registry = await (await request('/r/toastory.json')).json();
assert.equal(registry.name, 'toastory');
assert.equal(registry.files[0].type, 'registry:component');
const llms = await read('/llms.txt');
const full = await read('/llms-full.txt');
validate(llms.includes(`${canonicalOrigin}/packages`) && llms.includes(`${canonicalOrigin}/llms-full.txt`), 'Crawler documentation is discoverable');
for (const { pathname } of urls.filter(({ pathname }) => pathname.startsWith('/docs/'))) {
  validate(llms.includes(`${canonicalOrigin}${pathname}`) && full.includes(pathname), `Crawler reference misses ${pathname}`);
}

const assets = new Set(['/favicon.svg', '/site.webmanifest', '/llms.txt', '/llms-full.txt', '/robots.txt', '/sitemap.xml', '/r/toastory.json']);
const checkedLinks = new Set();
for (const [path, html] of pages) {
  for (const [, raw] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    const link = new URL(raw.replaceAll('&amp;', '&'), `${canonicalOrigin}${path}`);
    if (link.origin !== canonicalOrigin) continue;
    const { pathname, hash } = link;
    if (checkedLinks.has(link.href)) continue;
    checkedLinks.add(link.href);
    const target = pages.get(pathname);
    validate(target || assets.has(pathname), `${path} links to missing ${pathname}`);
    if (target && hash) validate(target.includes(`id="${decodeURIComponent(hash.slice(1))}"`), `${path} links to missing ${pathname}${hash}`);
  }
}

assert.deepEqual(errors, []);
console.log(`Verified ${pages.size} indexable pages and ${checkedLinks.size} internal destinations, plus robots, crawler docs and the registry.`);
