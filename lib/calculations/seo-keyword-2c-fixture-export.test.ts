import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { it, expect } from 'vitest';
import { getToolBySlug } from '@/lib/data/tools';
import oldTools from '@/lib/calculations/engineering-ev-baseline.json';
import approved2a from '@/lib/calculations/seo-keyword-2ar-approved.json';
import approved2b from '@/lib/calculations/seo-keyword-2b-approved.json';

const EXPORT = process.env.SEO_2C_EXPORT === '1';

it('exports reviewed Phase 2-C amendments', () => {
  if (!EXPORT) return;
  const hash = (text: string | Buffer) => createHash('sha256').update(text).digest('hex');
  const editorial = new Set(['metaTitle', 'metaDescription', 'pageHeading', 'faqs', 'description', 'longDescription', 'relatedToolIds']);
  const slugs = ['three-phase-current', 'earth-conductor', 'transformer-load', 'ups-capacity'] as const;
  const records = slugs.map((slug) => {
    const baseline = oldTools.tools.find((t) => t.slug === slug)!;
    const amend2b = approved2b.records.find((r) => r.slug === slug);
    const beforeSnapshot = amend2b?.after ?? baseline;
    const after = getToolBySlug(slug)!;
    const changed = Object.keys({ ...beforeSnapshot, ...after }).filter(
      (key) => JSON.stringify(Reflect.get(beforeSnapshot, key)) !== JSON.stringify(Reflect.get(after, key)),
    );
    expect(changed.length, slug).toBeGreaterThan(0);
    for (const key of changed) expect(editorial.has(key), `${slug}.${key}`).toBe(true);
    return {
      slug,
      beforeHash: amend2b ? amend2b.afterHash : hash(JSON.stringify(baseline)),
      afterHash: hash(JSON.stringify(after)),
      changedFields: changed,
      after,
    };
  });
  const files: Record<string, { before?: string; after: string }> = {};
  const paths = [
    'lib/data/tools.ts',
    'lib/data/tools-extra.ts',
    'lib/data/calculator-guides.ts',
    'lib/data/articles-guides.ts',
    'lib/data/articles.ts',
    'lib/us/content/spec-to-content.ts',
    'lib/us/content/group-a-part1.ts',
    'lib/us/seo-keyword-2c-content.ts',
    'lib/us/tool-presentation.ts',
    'app/us/tools/electrical/[slug]/page.tsx',
    'app/us/tools/facility/ev-charging-cost/page.tsx',
    'components/calculators/us/us-new-tool-page.tsx',
    'components/seo/us-seo-2a-sections.tsx',
    'lib/us/guides/published-guides.ts',
    'lib/us/guides/internal-f12-guides.ts',
  ];
  for (const path of paths) {
    const amend2a = approved2a.files[path as keyof typeof approved2a.files];
    const amend2bFile = approved2b.files[path as keyof typeof approved2b.files];
    const normalized = fs.readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
    const entry: { before?: string; after: string } = { after: hash(normalized) };
    if (amend2bFile?.after) entry.before = amend2bFile.after;
    else if (amend2a?.after) entry.before = amend2a.after;
    files[path] = entry;
  }
  const fixture = { scope: 'Phase SEO-Keyword 2-C; reviewed editorial-only differences', records, files };
  fs.writeFileSync('lib/calculations/seo-keyword-2c-approved.json', `${JSON.stringify(fixture, null, 2)}\n`);
});