import PuePage from '@/app/us/tools/facility/data-center-pue/page';
import { FavoriteProvider } from '@/components/providers/favorite-provider';
import { ToastProvider } from '@/components/providers/toast-provider';
import { RegionProvider } from '@/components/providers/region-provider';

export function PueAuditPage() {
  return <RegionProvider region="US"><ToastProvider><FavoriteProvider region="US"><PuePage /></FavoriteProvider></ToastProvider></RegionProvider>;
}
