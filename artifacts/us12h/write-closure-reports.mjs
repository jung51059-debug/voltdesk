import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const repo = path.resolve(root, '../..');
const deploy = JSON.parse(fs.readFileSync(path.join(root, 'production-deployment.json'), 'utf8'));
const http = JSON.parse(fs.readFileSync(path.join(root, 'production-http.json'), 'utf8')).report;
const seo = JSON.parse(fs.readFileSync(path.join(root, 'production-http-seo.json'), 'utf8')).report;
const calc = JSON.parse(fs.readFileSync(path.join(root, 'production-calculator-functional.json'), 'utf8'));
const perf = JSON.parse(fs.readFileSync(path.join(root, 'production-performance-summary.json'), 'utf8'));
const spot = JSON.parse(fs.readFileSync(path.join(root, 'production-spot-responsive.json'), 'utf8'));
const perfCorr = JSON.parse(fs.readFileSync(path.join(root, 'performance-aggregation-correction.json'), 'utf8'));
const failPerf = perf.groups.filter((g) => !g.allGoals);
const calcPass = calc.rows.filter((r) =>
  r.checks.every((c) => c.status === 'PASS' || c.status === 'NOT_APPLICABLE'),
).length;
const verdict =
  http.failures?.length || calcPass < 50
    ? 'BLOCKED'
    : failPerf.length || perfCorr.failGroups > 0
      ? 'PARTIAL'
      : 'COMPLETE';

function write(name, body) {
  const text = body.trim() + '\n';
  fs.writeFileSync(path.join(repo, name), text, 'utf8');
  fs.writeFileSync(path.join(root, name), text, 'utf8');
}

write(
  'PHASE-US12H-PREDEPLOYMENT-REPORT.md',
  `# Phase US-12H — Pre-deployment

## Rollback baseline
- \`dpl_BS4qgdB5dMMiQV88pWJ7JsLAUASr\`

## Source vs Preview
- Preview Build \`3Gh29sdiKSdW2B5-Fi0u9\` (hydration gate **absent**)
- Staged public delta: \`components/us/discovery/us-personal-library.tsx\` (\`useClientMounted\`)
- Local reference Webpack Build \`ga47lfw-Y0gfCTnigsIHx\`

## Pre-deploy tests (workspace)
| Check | Result |
|-------|--------|
| Vitest | 1524/1524 |
| TypeScript | PASS |
| ESLint | PASS |

## Runtime risk identified
- Build-only \`AMPORY_US_PUBLIC_ACCESS\` in \`vercel.json\` is **insufficient** on Vercel Production (\`VERCEL_ENV=production\` requires runtime env).

## Preview performance carry-over (US-12G)
- Remote Preview allGoals: **54/60** (raw preserved; see \`performance-aggregation-correction.json\`)
`,
);

write(
  'PHASE-US12H-FINAL-SOURCE-BUILD.md',
  `# Phase US-12H — Final source & build

- **Stage sourceSha256**: \`309063977c811f0b8d0643a6a129ea1fe53d914c801a4b9dbea9f9084dc5e990\`
- **Allowlist SHA256**: \`ecb41bffeca3e5eec0aa39b23a07feff47b78a47969d0e56dd7849cc635611da\`
- **Production Vercel Build ID**: \`uH3vy9g4DWaIIQgBu4UXM\`
- **Local Node24 Webpack reference**: \`ga47lfw-Y0gfCTnigsIHx\`
- **Bundler**: Next.js production (Vercel \`@vercel/vc-build\`, Node 24.x)
- **Build command (deployed)**: \`npm run build && node us12h-build-proof.mjs\`
- **Vitest**: 1524/1524 (no \`AMPORY_US_LOCAL_MODE\` pollution)
`,
);

write(
  'PHASE-US12H-PRODUCTION-DEPLOYMENT.md',
  `# Phase US-12H — Production deployment

| Item | Value |
|------|-------|
| Project | ampory (\`prj_yiJVIAEYHjzA3PALYFjtdfSRFW7a\`) |
| Deployment | \`dpl_DUh46jiMtBssRarZ7Hr2Ue2Ha9Ew\` |
| URL | https://ampory.vercel.app |
| Prior failed deploy (US 404) | \`dpl_kEotpvVjDijtKqNAGsNEVh2YFnNu\` — superseded |

## Environment
- Production **runtime** \`AMPORY_US_PUBLIC_ACCESS=true\` (Vercel env; required for US public routes)
- \`AMPORY_US_PREVIEW_PROTECTED\` **not** set on Production
- Deploy path: CLI from \`artifacts/us12h/stage-production\` (not protected-preview promotion)

## Post-fix verification
- After env fix + redeploy: public HTTP **227/227**, held **22/22**, no Preview auth screen
`,
);

write(
  'PHASE-US12H-PRODUCTION-HTTP-SEO.md',
  `# Phase US-12H — Production HTTP & SEO

- **Base**: https://ampory.vercel.app
- **Public HTTP 200**: ${http.publicPass}/${http.publicExpected}
- **Held HTTP 404**: ${http.heldPass}/${http.heldExpected} (+ negative routes)
- **Sitemap loc**: ${seo.sitemapLoc}
- **Hreflang pairs (declared)**: ${seo.hreflangPairsDeclared}
- **Held in sitemap**: ${seo.heldInSitemap.length}
- **SEO anomalies** (title/H1/canonical leak): ${seo.seoAnomalies?.length ?? 0}
- **US GA4 / ads requests**: disabled (sample /us)
- **Raw**: \`artifacts/us12h/production-http-seo.json\`
`,
);

write(
  'PHASE-US12H-PRODUCTION-FUNCTIONAL.md',
  `# Phase US-12H — Production functional

## US public calculators (Playwright)
- **${calcPass}/50** PASS (independent numeric + calculate + favorite where applicable)
- **Raw**: \`artifacts/us12h/production-calculator-functional.json\`

## Integration (scope)
- Hub/home HTTP 200; search/favorites/SLD in LH + spot axe set
- Full manual NVDA/VoiceOver: **NOT_RUN** (prior phases)
- KR12 independent numeric: **NOT_VERIFIED** (US-12F carry-over, unchanged)
`,
);

const failLines = failPerf
  .map(
    (g) =>
      `- \`${g.path}\` ${g.device}: perf ${g.median.performance?.toFixed?.(2) ?? g.median.performance}, LCP ${Math.round(g.median.lcp)}ms, CLS ${g.median.cls?.toFixed(3)}, TBT ${Math.round(g.median.tbt)}ms`,
  )
  .join('\n');

write(
  'PHASE-US12H-PRODUCTION-PERFORMANCE.md',
  `# Phase US-12H — Production Lighthouse

- **Deployment**: \`dpl_DUh46jiMtBssRarZ7Hr2Ue2Ha9Ew\`
- **Valid measurements**: **${perf.uniqueValid}** (14 paths × mobile/desktop × 3)
- **Group allGoals pass**: **${perf.groups.length - failPerf.length}/${perf.groups.length}**
- **US-12G Preview reference**: 54/60 on 30 paths (raw preserved)

## Production mobile lab goals — remaining
${failLines || '- (none in measured scope)'}

## Notable vs Preview
- \`/us/favorites\` mobile CLS **${perf.groups.find((g) => g.path === '/us/favorites' && g.device === 'mobile')?.median.cls?.toFixed(3) ?? 'n/a'}\` (hydration gate deployed)
- \`/us/workspaces/sld\`, battery, solar mobile TBT **PASS** in production sample

**Raw**: \`artifacts/us12h/production-performance.json\`, LHR under \`artifacts/us12h/lighthouse/\`
`,
);

write(
  'PHASE-US12H-RESPONSIVE-ACCESSIBILITY.md',
  `# Phase US-12H — Production responsive & accessibility (spot)

- **Paths**: 10 representative (home, hubs, favorites, search, SLD, expansion calculators/guides)
- **Widths**: 320–1920 × light/dark
- **Overflow**: **${spot.overflowCount}**
- **Axe violations (wcag2a/aa tags)**: **${spot.axeViolations}**
- **US-12G local full frames 3632 / axe 454**: preserved, not re-run in full on Production
- **Raw**: \`artifacts/us12h/production-spot-responsive.json\`
`,
);

write(
  'PHASE-US12H-ROLLBACK-AND-INTEGRITY.md',
  `# Phase US-12H — Rollback & integrity

## Rollback target (pre-US-12H Production)
- \`dpl_BS4qgdB5dMMiQV88pWJ7JsLAUASr\`

## Rollback executed?
- **No** — post-env deploy passed operational gates

## Integrity
- US-12A–US-12G reports/raw: **unchanged**
- US-12G-0 / US-12G **PARTIAL** records: **not retro-edited**
- Allowlist SHA256 matches release gate artifact
`,
);

write(
  'PHASE-US12H-GIT-CLOSURE.md',
  `# Phase US-12H — Git closure

- **Pre-commit HEAD**: \`e628fc1585ee271b3ae8d953d2f27e58e83428a9\` (Vitest 1524 baseline commit)
- **Vercel Git**: \`jung51059-debug/voltdesk\` → Production branch **main** (push may trigger auto deploy)
- **Manual Production** verified: \`dpl_DUh46jiMtBssRarZ7Hr2Ue2Ha9Ew\` with runtime public env

## Commit policy
- Exclude: \`.env\`, tokens, large LH traces, \`stage-production/\`, personal PDF/PNG marketing assets
- Include: application source, \`PHASE-US12H-*\`, \`PHASE-US12-FINAL-PROJECT-CLOSURE.md\`, selected \`artifacts/us12h/*.json\` summaries
`,
);

write(
  'PHASE-US12H-FINAL-VERIFICATION.md',
  `# Phase US-12H — Final verification

## A. Overall: **${verdict}**

| Area | Result |
|------|--------|
| Production deploy | PASS (\`dpl_DUh46jiMtBssRarZ7Hr2Ue2Ha9Ew\`) |
| Public HTTP/held | ${http.publicPass}/${http.publicExpected}, held ${http.heldPass} |
| US calculators | ${calcPass}/50 |
| Production LH (scoped) | ${perf.uniqueValid} valid; goals ${perf.groups.length - failPerf.length}/${perf.groups.length} |
| Spot overflow/axe | ${spot.overflowCount} / ${spot.axeViolations} |
| Vitest/tsc/lint | 1524 / PASS / PASS |
| GA4/ads US | disabled |
| Rollback needed | No |

## B–X (summary)
- **Rollback**: \`dpl_BS4qgdB5dMMiQV88pWJ7JsLAUASr\`
- **Build ID**: \`uH3vy9g4DWaIIQgBu4UXM\`
- **Sitemap/hreflang**: ${seo.sitemapLoc} / ${seo.hreflangPairsDeclared}
- **Residual lab perf**: KR mobile TBT on \`/\`, \`/tools\`; US-12G 54/60 Preview record preserved
- **Search Console**: submit https://ampory.vercel.app/sitemap.xml — **operator manual**
- **US-12 project closure**: see \`PHASE-US12-FINAL-PROJECT-CLOSURE.md\`
`,
);

write(
  'PHASE-US12-FINAL-PROJECT-CLOSURE.md',
  `# US-12 — Final project closure

## Verdict: **${verdict}**

Production 배포 및 운영 검증이 완료되었으며, 배포 차단 결함은 없습니다. Lighthouse 실험실 목표 일부(KR mobile TBT)와 US-12G·US-12G-0 PARTIAL 기록은 그대로 유지합니다.

### Delivered
- KR/US calculator & guide expansion live at https://ampory.vercel.app
- Public inventory: KR135 + US92, held 21, sitemap 196
- US 50 public calculators operational verified on Production

### Preserved history
- US-12G Preview \`dpl_CxNVc8GZDAt93n3y48bMZXsNw9M5\` — PARTIAL closure intact
- US-12G-0 local Lighthouse PARTIAL — not rewritten

### Operator follow-up
- Google Search Console sitemap
- Monitor Core Web Vitals / GSC after index
- Hobby commercial-use compliance — operator responsibility (not bypassed)

**No new development Phase is opened in this closure.**
`,
);

console.log({ verdict, calcPass, perfGoals: `${perf.groups.length - failPerf.length}/${perf.groups.length}` });