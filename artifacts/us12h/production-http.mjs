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
      rows.push({ path: t.path, expected: t.expected, status: res.status, pass: res.status === t.expected });
    }
  }),
);
rows.sort((a, b) => a.path.localeCompare(b.path));
const failures = rows.filter((r) => !r.pass);
const sitemap = await (await fetch(base + '/sitemap.xml')).text();
const smUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const sample = await fetch(base + '/us').then((r) => r.text());
const dom = new JSDOM(sample);
const doc = dom.window.document;
const report = {
  checkedAt: new Date().toISOString(),
  base,
  publicExpected: publicPaths.length,
  publicPass: rows.filter((r) => r.expected === 200 && r.pass).length,
  heldExpected: held.length,
  heldPass: rows.filter((r) => held.includes(r.path) && r.pass).length,
  failures,
  sitemapLoc: smUrls.length,
  usHomeTitle: doc.title,
  usRobots: doc.querySelector('meta[name="robots"]')?.content,
  usNoPreviewAuth: !sample.includes('vercel.com/login'),
  ga: sample.includes('googletagmanager.com'),
  ads: sample.includes('adsbygoogle'),
};
fs.writeFileSync(out + '/production-http.json', JSON.stringify({ report, rows }, null, 2));
fs.writeFileSync(out + '/sitemap.xml', sitemap);
console.log(report);
if (failures.length) process.exit(1);