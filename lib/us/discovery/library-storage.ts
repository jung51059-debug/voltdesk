import { STORAGE_KEYS_US } from "@/lib/storage/region-keys";

export const US_RECENT_LIMIT = 12;
const eventName = "ampory-us-library";
const fallback = new Map<string, string[]>();
export const cleanUsIds = (value: unknown): string[] => Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === "string" && id.length > 0))] : [];

export function readUsLibrary(key: string): string[] {
  if (typeof window === "undefined") return [];
  if (fallback.has(key)) return fallback.get(key)!;
  try { return cleanUsIds(JSON.parse(window.localStorage.getItem(key) ?? "[]")); } catch { return []; }
}

function writeUsLibrary(key: string, ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      let invalid = false;
      try { const value = JSON.parse(raw); invalid = !Array.isArray(value) || value.some(id => typeof id !== "string"); } catch { invalid = true; }
      if (invalid && !window.localStorage.getItem(`${key}:recovery`)) window.localStorage.setItem(`${key}:recovery`, raw);
    }
    window.localStorage.setItem(key, JSON.stringify(ids)); fallback.delete(key);
  } catch { fallback.set(key, ids); }
  window.dispatchEvent(new Event(eventName));
}

export function subscribeUsLibrary(listener: () => void) {
  const onStorage = () => { fallback.clear(); listener(); };
  window.addEventListener("storage", onStorage); window.addEventListener(eventName, listener);
  return () => { window.removeEventListener("storage", onStorage); window.removeEventListener(eventName, listener); };
}

export const readUsFavoriteIds = () => readUsLibrary(STORAGE_KEYS_US.favorites);
export const readUsRecentIds = () => readUsLibrary(STORAGE_KEYS_US.recentTools);
export function toggleUsFavorite(id: string) {
  const ids = readUsFavoriteIds(), active = !ids.includes(id);
  writeUsLibrary(STORAGE_KEYS_US.favorites, active ? [id, ...ids] : ids.filter(value => value !== id));
  return active;
}
export function recordUsRecent(id: string, eligible: string[]) {
  if (!eligible.includes(id)) return;
  writeUsLibrary(STORAGE_KEYS_US.recentTools, [id, ...readUsRecentIds().filter(value => value !== id && eligible.includes(value))].slice(0, US_RECENT_LIMIT));
}
export const clearUsRecent = () => writeUsLibrary(STORAGE_KEYS_US.recentTools, []);
