import { UsPersonalLibrary } from "@/components/us/discovery/us-personal-library";
import type { UsHomeSearchItem } from "@/lib/us/home/search";
export function UsFavoritesClient({items}:{items:UsHomeSearchItem[]}) { return <UsPersonalLibrary items={items} favoritesOnly/>; }
