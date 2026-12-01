import type { RegionCode } from './config';

/** Same hub fallbacks as the full server resolver for routes without a known pair. */
export function regionalSwitchFallback(pathname: string, target: RegionCode): string {
  if (target === 'US') {
    if (pathname.startsWith('/tools')) return '/us/tools';
    if (pathname.startsWith('/references')) return '/us/references';
    if (pathname.startsWith('/about')) return '/us/about';
    if (pathname.startsWith('/contact')) return '/us/contact';
    return '/us';
  }
  if (!pathname.startsWith('/us')) return pathname;
  if (pathname.startsWith('/us/tools')) return '/tools';
  if (pathname.startsWith('/us/references')) return '/references';
  return '/';
}
