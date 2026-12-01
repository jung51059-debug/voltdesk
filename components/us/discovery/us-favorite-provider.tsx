"use client";
import { useMemo, useSyncExternalStore } from "react";
import { FavoriteContext } from "@/components/providers/favorite-provider";
import { readUsFavoriteIds, subscribeUsLibrary, toggleUsFavorite } from "@/lib/us/discovery/library-storage";
const snapshot = () => JSON.stringify(readUsFavoriteIds());
export function UsFavoriteProvider({ children }: { children: React.ReactNode; region?: unknown }) {
  const raw = useSyncExternalStore(subscribeUsLibrary, snapshot, () => "[]");
  const value = useMemo(() => { const favorites = JSON.parse(raw) as string[]; return { favorites, isFavorite: (id: string) => favorites.includes(id), toggle: toggleUsFavorite }; }, [raw]);
  return <FavoriteContext.Provider value={value}>{children}</FavoriteContext.Provider>;
}
