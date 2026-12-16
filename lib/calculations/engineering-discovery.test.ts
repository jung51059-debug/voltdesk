import { afterEach, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import baseline from './engineering-discovery-baseline.json';
import { approvedSeoToolHash, approvedSeoFileHash } from './seo-keyword-2c-expectations';
import { getPublishedTools, getRelatedTools, getToolBySlug, tools } from '@/lib/data/tools';
import { getCategoryById, getHubCategories } from '@/lib/data/categories';
import { searchCatalog } from '@/lib/search';
import { buildUsHomeCatalog } from '@/lib/us/home/catalog';
import { searchUsHome } from '@/lib/us/home/search';
import { buildUsSearchIndex } from '@/lib/us/search-index';
import { buildUsToolPresentation } from '@/lib/us/tool-presentation';
import { ENGINEERING_RELATED_SLUGS } from '@/lib/discovery/engineering-related';
import { engineeringRelatedLinks } from '@/lib/discovery/engineering-links';
import { isUsPublicPath } from '@/lib/us/release-gate';
import { US_ROUTABLE_SLUGS } from '@/lib/us/us-routable-slugs';
import { usCalculatorJsonLd } from '@/lib/us/seo-calculator';
import { UsCalculatorSeo } from '@/components/seo/us-calculator-seo';
import { PueAuditPage } from './engineering-discovery.test-fixture';
import { UsExpansionEditorial } from '@/components/calculators/us/us-expansion-editorial';
import { generateStaticParams } from '@/app/us/tools/facility/[slug]/page';
import UsFacilityHubPage from '@/app/us/tools/facility/page';
import UsElectricalHubPage from '@/app/us/tools/electrical/page';
import allowlist from '@/lib/us/release-allowlist.json';

const phase8bPublic = ['server-rack-power', 'tons-refrigeration-to-kw', 'chiller-cop', 'chilled-water-flow', 'battery-round-trip-efficiency', 'battery-c-rate', 'ev-charging-time', 'ev-charger-amperage', 'vacuum-pressure-converter'];
const sha = (text: string) => createHash('sha256').update(text).digest('hex');
function mode(value: 'public' | 'protected-preview') {
  vi.stubEnv('VERCEL', '0');
  vi.stubEnv('AMPORY_US_LOCAL_MODE', value);
}
afterEach(() => vi.unstubAllEnvs());

it('preserves all 82 tool records, categories, engines and form implementations', () => {
  expect(getPublishedTools()).toHaveLength(82);
  expect(tools).toHaveLength(83);
  for (const t of baseline.tools) expect(sha(JSON.stringify(getToolBySlug(t.slug))), t.slug).toBe(approvedSeoToolHash(t.slug, t.sha256));
  const phase8PolicyFiles = new Set(['lib/us/release-allowlist.json', 'lib/us/hreflang-pairs.json', 'lib/us/sources/formula-review.ts']);
  for (const [file, hash] of Object.entries(baseline.immutable)) {
    if (phase8PolicyFiles.has(file)) continue;
    expect(sha(fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n')), file).toBe(approvedSeoFileHash(file, hash));
  }
  for (const t of getPublishedTools()) expect(getCategoryById(t.categoryId)?.domain).toBe(t.domain);
  expect(new Set(getHubCategories().map(c => c.slug)).size).toBe(getHubCategories().length);
  for (const slug of ['data-center-pue', 'ev-charging-cost']) expect(buildUsToolPresentation(slug)?.categoryId).toBe('cat-facility-ops');
  expect(getToolBySlug('data-center-pue')?.categoryId).toBe('cat-data-center');
  expect(getToolBySlug('ev-charging-cost')?.categoryId).toBe('cat-ev-charging');
});

it.each(baseline.krQueries)('finds KR $query without global synonym expansion', ({ query, slug }) => {
  expect(searchCatalog(query, 5).some(hit => hit.href === getToolBySlug(slug)!.href)).toBe(true);
});

it.each(baseline.usQueries)('finds preview US $query and includes Phase 8B public results', ({ query, slug }) => {
  mode('protected-preview');
  const preview = searchUsHome(buildUsHomeCatalog().searchItems, query, 5);
  expect(preview.some(hit => hit.href.endsWith('/' + slug))).toBe(true);
  mode('public');
  const results = searchUsHome(buildUsHomeCatalog().searchItems, query, 20);
  expect(results.every(hit => isUsPublicPath(hit.href))).toBe(true);
  if (phase8bPublic.includes(slug)) expect(results.some(hit => hit.href.endsWith('/' + slug))).toBe(true);
});

it.each(baseline.legacySearch)('preserves KR top-five ordering for $query', ({ query, hits }) => {
  expect(searchCatalog(query, 5).map(hit => hit.href)).toEqual(hits);
});
it.each(baseline.legacyUsSearch)('preserves public US top-five ordering for $query', ({ query, hits }) => {
  mode('public');
  expect(searchUsHome(buildUsHomeCatalog().searchItems, query, 5).map(hit => hit.href)).toEqual(hits);
});

it.each(Object.keys(ENGINEERING_RELATED_SLUGS))('keeps %s recommendations relevant, unique, routable and gated', slug => {
  const tool = getToolBySlug(slug)!;
  const related = getRelatedTools(tool);
  expect(related.length).toBeGreaterThan(0);
  expect(related.length).toBeLessThanOrEqual(5);
  expect(new Set(related.map(t => t.href)).size).toBe(related.length);
  expect(related.every(t => t.status === 'published' && t.id !== tool.id)).toBe(true);
  for (const releaseMode of ['public', 'disabled', 'protected-preview'] as const) {
    const links = engineeringRelatedLinks(slug, 'US', releaseMode);
    expect(new Set(links.map(l => l.href)).size).toBe(links.length);
    for (const link of links) {
      expect(US_ROUTABLE_SLUGS).toContain(link.href.split('/').at(-1));
      expect(link.href).not.toBe('/us' + tool.href);
      if (releaseMode !== 'protected-preview') expect(isUsPublicPath(link.href)).toBe(true);
    }
  }
});

it('uses distinct topic-specific next steps instead of a repeated large list', () => {
  expect(ENGINEERING_RELATED_SLUGS['vacuum-pressure-converter']).toEqual(['tons-refrigeration-to-kw', 'chiller-cop', 'chilled-water-flow']);
  expect(ENGINEERING_RELATED_SLUGS['ev-charging-time']).not.toEqual(ENGINEERING_RELATED_SLUGS['ev-charging-cost']);
  expect(ENGINEERING_RELATED_SLUGS['battery-capacity']).toEqual(expect.arrayContaining(['battery-round-trip-efficiency', 'battery-c-rate', 'ups-backup-time']));
  expect(engineeringRelatedLinks('server-rack-power', 'US', 'protected-preview').find(r => r.href.endsWith('/data-center-pue'))?.label).toBe('Data Center PUE — Site Energy');
});

it('preserves routable inventory and held/workspace policy (public counts in Phase 8B policy tests)', () => {
  expect(US_ROUTABLE_SLUGS).toHaveLength(74);
  expect(allowlist.filter(r => r.kind === 'calculator' && r.status === 'BLOCKED_TECHNICAL')).toHaveLength(15);
  expect(allowlist.filter(r => r.kind === 'workspace')).toHaveLength(4);
  mode('protected-preview');
  expect(buildUsSearchIndex()).toHaveLength(114);
  expect(buildUsHomeCatalog().calculators).toHaveLength(59);
  expect(buildUsHomeCatalog().searchItems.filter(item => item.publication === 'pending')).toHaveLength(0);
});

it('adds breadcrumb and WebApplication data without inventing an empty-page FAQ', () => {
  const html = renderToStaticMarkup(createElement(UsCalculatorSeo, { title: 'Example', description: 'Visible model scope.', path: '/us/tools/facility/example', domain: 'facility', showBreadcrumb: true }));
  expect(html).toContain('BreadcrumbList');
  expect(html).toContain('WebApplication');
  expect(html).toContain('aria-label="Breadcrumb"');
  expect(html).not.toContain('FAQPage');
  expect(html).toContain('https://ampory.vercel.app/us/tools/facility/example');
});

it('lists 59 calculators on hub pages in public and preview modes', () => {
  for (const releaseMode of ['public', 'protected-preview'] as const) {
    mode(releaseMode);
    const html = renderToStaticMarkup(createElement(UsFacilityHubPage)) + renderToStaticMarkup(createElement(UsElectricalHubPage));
    const paths = [...html.matchAll(/href="(\/us\/tools\/(?:facility|electrical)\/[^"?#]+)"/g)].map(m => m[1]);
    expect(new Set(paths).size).toBe(59);
    for (const slug of phase8bPublic) expect(paths.includes('/us/tools/facility/' + slug)).toBe(true);
    for (const held of allowlist.filter(r => r.status === 'BLOCKED_TECHNICAL')) expect(paths).not.toContain(held.path);
  }
});

it('PUE structured FAQ exactly uses questions and answers already in the calculator body', () => {
  const html = renderToStaticMarkup(createElement(PueAuditPage));
  const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const scripts = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
  const faq = scripts.flatMap(s => s['@graph'] ?? [s]).find(s => s['@type'] === 'FAQPage');
  expect(faq.mainEntity).toHaveLength(3);
  for (const q of faq.mainEntity) {
    expect(body).toContain(q.name);
    expect(body).toContain(q.acceptedAnswer.text);
  }
});

it('retains existing application type and emits one matching editorial FAQ graph', () => {
  const html = renderToStaticMarkup(createElement(UsExpansionEditorial, { slug: 'solar-panel-calculator' }));
  expect(html.match(/"@type":"FAQPage"/g)).toHaveLength(1);
  const graph = usCalculatorJsonLd(buildUsToolPresentation('solar-panel-calculator')!)['@graph'];
  expect(graph[0]).toMatchObject({ '@type': ['SoftwareApplication', 'WebApplication'] });
  expect(html).toContain('Performance ratio vs system loss?');
});

it('includes the existing trend-analysis route in static prerender parameters', async () => {
  expect(await generateStaticParams()).toContainEqual({ slug: 'trend-analysis' });
});
