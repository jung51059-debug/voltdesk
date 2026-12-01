import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const base = 'https://ampory.vercel.app';
const out = 'artifacts/us12h';
const allow = JSON.parse(fs.readFileSync('lib/us/release-allowlist.json', 'utf8'));
const kr = JSON.parse(fs.readFileSync('artifacts/us12c/kr-paths.json', 'utf8'));
const publicPaths = [...new Set([...kr, ...allow.filter((r) => r.status.startsWith('READY')).map((r) => r.path)])];
const held = allow.filter((r) => !r.status.startsWith('READY')).map((r) => r.path);
const negatives = ['/us/tools/electrical/short-circuit', '/completion-missing'];
const targets = [
  ...publicPaths.map((path) => ({ path, expected: 200 })),
  ...held.map((path) => ({ path, expected: 404 })),
  ...negatives.map((path) => ({ path, expected: 404 })),
];
const rows = [];
let idx = 0;
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (idx < targets.length) {
      const t = targets[idx++];
      const res = await fetch(base + t.path, { redirect: 'manual' });
      const html = t.expected === 200 ? await res.text() : '';
      const dom = html ? new JSDOM(html) : null;
      const d = dom?.window.document;
      const meta = (n) => d?.querySelector(`meta[name="${n}"]`)?.content ?? '';
      const h1 = d ? [...d.querySelectorAll('h1')].map((e) => e.textContent?.trim() ?? '').join(' | ') : '';
      const previewInCanonical = (d?.querySelector('link[rel="canonical"]')?.href ?? '').includes('vercel.app') &&
        !(d?.querySelector('link[rel="canonical"]')?.href ?? '').startsWith(base);
      rows.push({
        path: t.path,
        expected: t.expected,
        status: res.status,
        pass: res.status === t.expected,
        title: d?.title ?? '',
        h1,
        robots: meta('robots'),
        canonical: d?.querySelector('link[rel="canonical"]')?.href ?? '',
        ogTitle: d?.querySelector('meta[property="og:title"]')?.content ?? '',
        description: meta('description'),
        jsonLdCount: d ? d.querySelectorAll('script[type="application/ld+json"]').length : 0,
        previewCanonicalLeak: previewInCanonical,
      });
      dom?.window.close();
    }
  }),
);
rows.sort((a, b) => a.path.localeCompare(b.path));
const failures = rows.filter((r) => !r.pass);
const sitemap = await (await fetch(base + '/sitemap.xml')).text();
const smUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const hrefs = JSON.parse(fs.readFileSync('lib/us/hreflang-pairs.json', 'utf8'));
const heldInSitemap = held.filter((p) => smUrls.some((u) => new URL(u).pathname === p));
const report = {
  checkedAt: new Date().toISOString(),
  base,
  publicExpected: publicPaths.length,
  publicPass: rows.filter((r) => r.expected === 200 && r.pass).length,
  heldExpected: held.length,
  heldPass: rows.filter((r) => held.includes(r.path) && r.pass).length,
  failures,
  seoAnomalies: rows.filter(
    (r) => r.pass && r.expected === 200 && (!r.title || !r.h1 || r.previewCanonicalLeak),
  ),
  sitemapLoc: smUrls.length,
  hreflangPairsDeclared: hrefs.length,
  heldInSitemap,
};
fs.writeFileSync(out + '/production-http-seo.json', JSON.stringify({ report, rows }, null, 2));
console.log(report);
if (failures.length || heldInSitemap.length) process.exit(1);