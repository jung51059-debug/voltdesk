import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const data = JSON.parse(fs.readFileSync(path.join(root, 'production-performance.json'), 'utf8'));
const valid = data.rows.filter((r) => r.valid);
const groups = new Map();
for (const r of valid) {
  const key = `${r.path}|${r.device}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(r);
}
const summary = [];
for (const [key, runs] of groups) {
  const [p, device] = key.split('|');
  const med = (arr) => {
    const s = [...arr].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  };
  const perf = runs.map((r) => r.performance);
  const lcp = runs.map((r) => r.lcp);
  const cls = runs.map((r) => r.cls);
  const tbt = runs.map((r) => r.tbt);
  summary.push({
    path: p,
    device,
    runs: runs.length,
    median: {
      performance: med(perf),
      lcp: med(lcp),
      cls: med(cls),
      tbt: med(tbt),
    },
    allGoals: med(perf) >= 0.9 && med(lcp) <= 2500 && med(cls) <= 0.1 && med(tbt) <= 200,
  });
}
fs.writeFileSync(
  path.join(root, 'production-performance-summary.json'),
  JSON.stringify({ uniqueValid: valid.length, groups: summary, finishedAt: new Date().toISOString() }, null, 2),
);
console.log({ uniqueValid: valid.length, failGoals: summary.filter((g) => !g.allGoals).length, expectedValid: data.paths * 6 });