import { afterEach, expect, it, vi } from 'vitest';
import { regionalSwitchTargets } from './switch-targets.server';

afterEach(() => vi.unstubAllEnvs());

for (const slug of ['data-center', 'hvac-cooling', 'ev-charging']) {
  const kr = `/tools/categories/${slug}`;
  const us = `/us/tools/categories/${slug}`;
  it(`${slug}: protected category headers receive reciprocal regional destinations`, () => {
    vi.stubEnv('VERCEL', '0');
    vi.stubEnv('AMPORY_US_LOCAL_MODE', 'protected-preview');
    expect(regionalSwitchTargets('KR')[kr]).toBe(us);
    expect(regionalSwitchTargets('US')[us]).toBe(kr);
  });
  it(`${slug}: Phase 8B public policy links reciprocal category destinations`, () => {
    vi.stubEnv('VERCEL', '0');
    vi.stubEnv('AMPORY_US_LOCAL_MODE', 'public');
    expect(regionalSwitchTargets('KR')[kr]).toBe(us);
    expect(regionalSwitchTargets('US')[us]).toBe(kr);
  });
}
