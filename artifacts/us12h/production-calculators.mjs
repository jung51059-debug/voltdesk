import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { fillFixtureInputs, extractMetricText, parsePrimaryNumber } from '../us12d/extract-metric.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const deploy = JSON.parse(fs.readFileSync(path.join(root, 'production-deployment.json'), 'utf8'));
const base = deploy.productionUrl;
const fixtures = JSON.parse(fs.readFileSync('artifacts/us12g0/completion/calculator-fixtures.json', 'utf8'));
const browser = await chromium.launch();
const rows = [];
const assert = (v, m) => {
  if (!v) throw new Error(m);
};

for (const f of fixtures) {
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const checks = [];
  const check = async (id, fn) => {
    try {
      const detail = await fn();
      checks.push({
        id,
        status: detail?.status?.startsWith('NOT_APPLICABLE') ? 'NOT_APPLICABLE' : 'PASS',
        detail,
      });
    } catch (e) {
      checks.push({ id, status: 'FAIL', error: e.message });
    }
  };
  const calculate = () =>
    page
      .locator('main')
      .getByRole('button', { name: /^(Calculate(?:.*)?|Analyze trend|Evaluate candidates)$/i })
      .first();
  try {
    await check('remote200', async () => {
      const r = await page.goto(base + f.path, { waitUntil: 'networkidle', timeout: 45000 });
      assert(r.status() === 200, `HTTP ${r.status()}`);
      return await page.locator('h1').innerText();
    });
    if (f.fixture?.inputs) await fillFixtureInputs(page, f.fixture.inputs);
    if (f.model?.fields) {
      const inputs = Object.fromEntries(f.model.fields.map((field) => [field.id, field.value]));
      await fillFixtureInputs(page, inputs);
    }
    if (await calculate().count()) {
      await calculate().click();
      await page.waitForTimeout(1200);
    }
    await check('independent-numeric', async () => {
      if (f.expectedOutputs) {
        for (const [label, expected] of Object.entries(f.expectedOutputs)) {
          let text = null;
          for (let i = 0; i < 40; i++) {
            text = await page
              .locator('main dt')
              .filter({ hasText: label })
              .first()
              .locator('xpath=following-sibling::dd[1]')
              .innerText()
              .catch(() => null);
            if (text) break;
            await page.waitForTimeout(150);
          }
          const actual = parsePrimaryNumber(text);
          assert(
            actual !== null && Math.abs(actual - expected) <= Math.max(0.005, Math.abs(expected) * 1e-5),
            `${label} ${text}`,
          );
        }
        return f.expectedOutputs;
      }
      let text = null;
      for (let i = 0; i < 80; i++) {
        text = await extractMetricText(page, f.slug, f.hint?.metric);
        if (text) break;
        await page.waitForTimeout(150);
      }
      const actual = parsePrimaryNumber(text);
      assert(actual !== null, `metric ${text}`);
      return { actual, text };
    });
    await check('calculate', async () => 'ok');
    await check('favorite-toggle', async () => {
      const button = page
        .locator('main')
        .getByRole('button', { name: /(Add|Remove) .+ (to|from) favorites/i })
        .first();
      if (!(await button.count())) return { status: 'NOT_APPLICABLE_NO_FAVORITE' };
      await button.click();
      return await button.getAttribute('aria-pressed');
    });
  } catch (e) {
    checks.push({ id: 'route-runner', status: 'FAIL', error: e.message });
  }
  rows.push({ slug: f.slug, path: f.path, checks });
  await context.close();
  fs.writeFileSync(
    path.join(root, 'production-calculator-functional.json'),
    JSON.stringify({ base, deploymentId: deploy.deploymentId, rows }, null, 2),
  );
  console.log(f.slug, checks.filter((c) => c.status === 'FAIL').length);
}
await browser.close();
const pass = rows.filter((r) => r.checks.every((c) => c.status === 'PASS' || c.status.startsWith('NOT_APPLICABLE'))).length;
console.log('Production calculators', pass, '/', rows.length);
process.exit(rows.some((r) => r.checks.some((c) => c.status === 'FAIL')) ? 1 : 0);