import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.dirname(fileURLToPath(import.meta.url));
const deploy = JSON.parse(fs.readFileSync(path.join(root, 'production-deployment.json'), 'utf8'));
const base = deploy.productionUrl;
const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920];
const paths = ['/', '/us', '/tools', '/us/tools', '/us/favorites', '/us/search', '/us/workspaces/sld'];
const additional = [
  '/us/tools/electrical/solar-panel-calculator',
  '/us/tools/facility/ev-charging-cost',
  '/us/references/how-many-solar-panels',
];
const browser = await chromium.launch();
const frames = [];
const axeRows = [];
for (const pathname of [...paths, ...additional]) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(base + pathname, { waitUntil: 'networkidle', timeout: 45000 });
  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => document.documentElement.classList.toggle('dark', t === 'dark'), theme);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      frames.push({
        path: pathname,
        theme,
        width,
        ...(await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > innerWidth + 2,
        }))),
      });
    }
  }
  await page.setViewportSize({ width: 390, height: 900 });
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  const axe = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } });
    return { violations: r.violations.length, incomplete: r.incomplete.length };
  });
  axeRows.push({ path: pathname, ...axe });
  await context.close();
}
await browser.close();
const out = {
  deploymentId: deploy.deploymentId,
  checkedAt: new Date().toISOString(),
  overflowCount: frames.filter((f) => f.overflow).length,
  axeViolations: axeRows.reduce((s, r) => s + r.violations, 0),
  frames,
  axe: axeRows,
};
fs.writeFileSync(path.join(root, 'production-spot-responsive.json'), JSON.stringify(out, null, 2));
console.log({ overflow: out.overflowCount, axeViolations: out.axeViolations });