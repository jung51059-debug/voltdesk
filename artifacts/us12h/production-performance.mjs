import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const root = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const deploy = JSON.parse(fs.readFileSync(path.join(root, 'production-deployment.json'), 'utf8'));
const base = deploy.productionUrl;
const representative = [
  '/',
  '/us',
  '/tools',
  '/us/tools',
  '/tools/electrical/three-phase-current',
  '/us/tools/electrical/three-phase-current',
  '/us/tools/electrical/rlc-impedance',
  '/us/tools/facility/energy-cost',
  '/us/references/kw-vs-kva',
  '/us/search',
  '/us/favorites',
  '/us/workspaces/sld',
];
const extraMobile = [
  '/us/tools/facility/battery-capacity',
  '/us/tools/electrical/solar-panel-calculator',
];
const paths = [...new Set([...representative, ...extraMobile])];
const dest = path.join(root, 'lighthouse');
const file = path.join(root, 'production-performance.json');
fs.mkdirSync(dest, { recursive: true });

const lhRoot = 'C:/Users/ksal3/AppData/Local/npm-cache/_npx/0f94ee7615faf582/node_modules/lighthouse';
const require = createRequire(path.join(lhRoot, 'package.json'));
const { default: lighthouse } = await import(pathToFileURL(path.join(lhRoot, 'core/index.js')).href);
const launcher = await import(pathToFileURL(require.resolve('chrome-launcher')).href);
const constants = await import(pathToFileURL(path.join(lhRoot, 'core/config/constants.js')).href);

const rows = [];
const browser = await chromium.launch();
const chromiumVersion = browser.version();
await browser.close();
const chrome = await launcher.launch({
  chromePath: chromium.executablePath(),
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-dev-shm-usage'],
});

const preflight = async (pathname) => {
  const url = base + pathname;
  const r = await fetch(url);
  return { url, status: r.status, ok: r.status === 200 };
};

const save = () =>
  fs.writeFileSync(
    file,
    JSON.stringify(
      {
        deploymentId: deploy.deploymentId,
        base,
        node: process.version,
        production: true,
        paths: paths.length,
        rows,
        finishedAt: new Date().toISOString(),
      },
      null,
      2,
    ),
  );

for (const pathname of paths) {
  const pre = await preflight(pathname);
  if (!pre.ok) {
    rows.push({ path: pathname, valid: false, error: `preflight ${pre.status}` });
    save();
    continue;
  }
  for (const device of ['mobile', 'desktop']) {
    for (let repeat = 1; repeat <= 3; repeat++) {
      if (rows.some((r) => r.path === pathname && r.device === device && r.repeat === repeat && r.valid)) continue;
      const url = base + pathname;
      const desktop = device === 'desktop';
      const ua = desktop
        ? `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/${chromiumVersion}`
        : `Mozilla/5.0 (Linux; Android 13; Pixel 5) AppleWebKit/537.36 Chrome/${chromiumVersion} Mobile`;
      const attempt = rows.filter((r) => r.path === pathname && r.device === device && r.repeat === repeat).length + 1;
      const name = `prod-${pathname.replaceAll('/', '_')}-${device}-${repeat}-a${attempt}`;
      try {
        const result = await lighthouse(
          url,
          {
            port: chrome.port,
            output: 'json',
            logLevel: 'error',
            onlyCategories: ['performance'],
            formFactor: device,
            emulatedUserAgent: ua,
            screenEmulation: {
              mobile: !desktop,
              width: desktop ? 1440 : 390,
              height: 900,
              deviceScaleFactor: 1,
              disabled: false,
            },
            throttlingMethod: 'simulate',
            throttling: desktop ? constants.throttling.desktopDense4G : constants.throttling.mobileSlow4G,
          },
          undefined,
          undefined,
        );
        const l = result.lhr;
        const a = l.audits;
        fs.writeFileSync(path.join(dest, name + '.json'), result.report);
        const valid =
          l.categories.performance.score !== null &&
          l.finalDisplayedUrl?.startsWith(base.replace(/\/$/, '')) &&
          a['http-status-code']?.score !== 0;
        rows.push({
          path: pathname,
          device,
          repeat,
          attempt,
          file: name,
          valid,
          performance: l.categories.performance.score,
          fcp: a['first-contentful-paint']?.numericValue,
          lcp: a['largest-contentful-paint']?.numericValue,
          cls: a['cumulative-layout-shift']?.numericValue,
          tbt: a['total-blocking-time']?.numericValue,
          finalUrl: l.finalDisplayedUrl,
          finishedAt: new Date().toISOString(),
        });
      } catch (e) {
        rows.push({ path: pathname, device, repeat, attempt, valid: false, error: e.message });
      }
      save();
      console.log(pathname, device, repeat, rows.at(-1).valid, rows.at(-1).performance);
    }
  }
}
await chrome.kill();
save();
console.log('Valid', rows.filter((r) => r.valid).length, 'of', paths.length * 6);