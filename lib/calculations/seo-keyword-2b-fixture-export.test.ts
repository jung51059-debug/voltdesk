import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { it, expect } from 'vitest';
import { getToolBySlug } from '@/lib/data/tools';
import oldTools from '@/lib/calculations/engineering-ev-baseline.json';
import approved2a from '@/lib/calculations/seo-keyword-2ar-approved.json';
import phase2ar from '@/docs/seo-research/2026-12-14/phase-2ar/baseline.json';

const EXPORT = process.env.SEO_2B_EXPORT === '1';

it('exports reviewed Phase 2-B amendments', () => {
  if (!EXPORT) return;
  const hash = (text: string | Buffer) => createHash('sha256').update(text).digest('hex');
  const editorial = new Set(['metaTitle', 'metaDescription', 'pageHeading', 'faqs', 'description', 'longDescription', 'relatedToolIds']);
  const slugs = ['cable-ampacity', 'breaker-current', 'monthly-energy'] as const;
  const records = slugs.map((slug) => {
    const baseline = oldTools.tools.find((t) => t.slug === slug)!;
    const amend2a = approved2a.records.find((r) => r.slug === slug);
    const beforeSnapshot = amend2a?.after ?? baseline;
    const after = getToolBySlug(slug)!;
    const changed = Object.keys({ ...beforeSnapshot, ...after }).filter(
      (key) => JSON.stringify(Reflect.get(beforeSnapshot, key)) !== JSON.stringify(Reflect.get(after, key)),
    );
    expect(changed.length, slug).toBeGreaterThan(0);
    for (const key of changed) expect(editorial.has(key), `${slug}.${key}`).toBe(true);
    return {
      slug,
      beforeHash: amend2a ? amend2a.afterHash : hash(JSON.stringify(baseline)),
      afterHash: hash(JSON.stringify(after).replaceAll('\r\n', '\n')),
      changedFields: changed,
      after,
    };
  });
  const files: Record<string, { before?: string; after: string }> = {};
  const paths = [
    'lib/data/tools.ts',
    'lib/data/tools-extra.ts',
    'lib/data/calculator-guides.ts',
    'lib/us/content/spec-to-content.ts',
    'lib/us/seo-keyword-2b-content.ts',
    'components/calculators/us/us-new-tool-page.tsx',
    'components/seo/us-seo-2a-sections.tsx',
    'app/us/tools/electrical/[slug]/page.tsx',
    'app/us/tools/electrical/solar-panel-calculator/page.tsx',
    'app/us/tools/electrical/electrical-load-estimator/page.tsx',
  ];
  for (const path of paths) {
    const amend2a = approved2a.files[path as keyof typeof approved2a.files];
    const phaseBefore = phase2ar.hashes[path as keyof typeof phase2ar.hashes];
    const normalized = fs.readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
    const entry: { before?: string; after: string } = { after: hash(normalized) };
    if (amend2a) entry.before = amend2a.after;
    else if (phaseBefore) entry.before = phaseBefore;
    files[path] = entry;
  }
  const fixture = { scope: 'Phase SEO-Keyword 2-B; reviewed editorial-only differences', records, files };
  fs.writeFileSync('lib/calculations/seo-keyword-2b-approved.json', `${JSON.stringify(fixture, null, 2)}\n`);
});
