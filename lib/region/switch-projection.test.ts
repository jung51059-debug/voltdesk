import { afterEach, expect, it, vi } from 'vitest';
import { regionalSwitchTargets } from './switch-targets.server';
import { regionalSwitchFallback } from './switch-fallback';
import { getRegionalSwitchTarget } from './switch';
import allowlist from '@/lib/us/release-allowlist.json';
import { getPublishedTools } from '@/lib/data/tools';
afterEach(() => vi.unstubAllEnvs());

it('preserves both regional destinations, including held tools, across release modes', () => {
  for (const mode of ['public', 'protected-preview', 'disabled']) {
    vi.stubEnv('AMPORY_US_BUILD_MODE', mode);
    for (const region of ['KR', 'US'] as const) {
      const target = region === 'US' ? 'KR' : 'US', map = regionalSwitchTargets(region);
      const paths = region === 'US' ? allowlist.map(a => a.path) : getPublishedTools().map(t => t.href);
      for (const p of paths) expect(map[p] ?? regionalSwitchFallback(p, target), `${mode} ${p}`).toBe(getRegionalSwitchTarget(p, target));
    }
  }
});

it('retains unknown-route hub fallbacks without importing the catalog on the client', () => {
  for (const mode of ['public', 'protected-preview']) {
    vi.stubEnv('AMPORY_US_BUILD_MODE', mode);
    for (const p of ['/references/not-a-guide', '/tools/advanced/not-a-tool', '/about/team', '/contact/form', '/new-page']) expect(regionalSwitchFallback(p, 'US')).toBe(getRegionalSwitchTarget(p, 'US'));
    for (const p of ['/us/tools/advanced/new', '/us/references/new', '/us/unknown']) expect(regionalSwitchFallback(p, 'KR')).toBe(getRegionalSwitchTarget(p, 'KR'));
  }
});
