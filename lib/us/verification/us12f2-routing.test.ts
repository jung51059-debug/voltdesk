import { afterEach, describe, expect, it, vi } from 'vitest';
import { usAccessDecision, usBuildMode, usRuntimeMode } from '@/lib/us/release-gate';

describe('US-12F-2 local protected-preview routing', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('uses AMPORY_US_LOCAL_MODE on local next start', () => {
    vi.stubEnv('AMPORY_US_LOCAL_MODE', 'protected-preview');
    expect(usBuildMode()).toBe('protected-preview');
    expect(usAccessDecision('/us/tools/electrical/solar-panel-calculator').allowed).toBe(true);
  });

  it('falls back to AMPORY_US_BUILD_MODE when LOCAL_MODE unset', () => {
    vi.stubEnv('AMPORY_US_LOCAL_MODE', '');
    vi.stubEnv('AMPORY_US_BUILD_MODE', 'protected-preview');
    expect(usBuildMode()).toBe('protected-preview');
  });

  it('still blocks protected-preview on Vercel production', () => {
    vi.stubEnv('AMPORY_US_LOCAL_MODE', '');
    vi.stubEnv('AMPORY_US_BUILD_MODE', 'protected-preview');
    expect(usRuntimeMode({ VERCEL: '1', VERCEL_ENV: 'production' })).toBe('disabled');
  });

  it('US-12G activated calculators are public-allowlisted in public mode', () => {
    vi.stubEnv('AMPORY_US_LOCAL_MODE', 'public');
    expect(usAccessDecision('/us/tools/electrical/solar-panel-calculator', 'public').allowed).toBe(true);
    expect(usAccessDecision('/us/tools/electrical/short-circuit', 'public').allowed).toBe(false);
  });
});