"use client";

import { useSyncExternalStore } from "react";
import { SectionHeading } from "@/components/home/section-heading";
import { ToolCard, ToolGrid, type ToolCardData } from "@/components/ui/tool-card";
import { loadFavorites, subscribeStorage } from "@/lib/storage/local";

export function HomeLibrary({ catalog }: { catalog: ToolCardData[] }) {
  const favRaw = useSyncExternalStore(subscribeStorage, () => JSON.stringify(loadFavorites()), () => "[]");
  const favs = (JSON.parse(favRaw) as string[]).map((id) => catalog.find(tool => tool.id === id)).filter(Boolean).slice(0, 6);

  if (favs.length === 0) return null;

  return (
    <section>
      <SectionHeading title="즐겨찾기" href="/favorites" linkLabel="관리" />
      <ToolGrid>
        {favs.map((tool) => (
          <ToolCard key={tool!.id} tool={tool!} />
        ))}
      </ToolGrid>
    </section>
  );
}
