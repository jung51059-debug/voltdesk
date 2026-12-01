import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveUsReleaseMode } from '@/lib/us/release-environment.mjs';
import { usAccessDecision, usBuildMode, usRuntimeMode } from '@/lib/us/release-gate';

describe('US-12G-0 release gate safety', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('local AMPORY_US_LOCAL_MODE does not override Vercel production resolver', () => {
    vi.stubEnv('AMPORY_US_LOCAL_MODE', 'protected-preview');
    expect(
      resolveUsReleaseMode({
        VERCEL: '1',
        VERCEL_ENV: 'production',
        VERCEL_PROJECT_ID: 'prj_yiJVIAEYHjzA3PALYFjtdfSRFW7a',
        AMPORY_US_LOCAL_MODE: 'protected-preview',
      }),
    ).toBe('disabled');
  });

  it('usRuntimeMode fail-closes protected-preview on production promotion', () => {
    vi.stubEnv('AMPORY_US_LOCAL_MODE', '');
    vi.stubEnv('AMPORY_US_BUILD_MODE', 'protected-preview');
    expect(usRuntimeMode({ VERCEL: '1', VERCEL_ENV: 'production' })).toBe('disabled');
  });

  it('activated calculators are public-only; short-circuit stays blocked', () => {
    vi.stubEnv('AMPORY_US_LOCAL_MODE', 'public');
    expect(usBuildMode()).toBe('public');
    expect(usAccessDecision('/us/tools/electrical/solar-panel-calculator', 'public').allowed).toBe(true);
    expect(usAccessDecision('/us/tools/electrical/short-circuit', 'public').allowed).toBe(false);
  });
});