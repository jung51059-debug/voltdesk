"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import type { UsHomeSearchItem } from "@/lib/us/home/search";
const SearchDialog = dynamic(() => import("./us-search-dialog"), { ssr: false });

export function UsGlobalSearch({ items }: { items: UsHomeSearchItem[] }) {
  const [open, setOpen] = useState(false), previous = useRef<HTMLElement | null>(null);
  const show = useCallback(() => { previous.current = document.activeElement as HTMLElement; setOpen(true); }, []);
  const close = useCallback(() => { setOpen(false); queueMicrotask(() => previous.current?.focus()); }, []);
  useEffect(() => { const key = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && !event.altKey) { event.preventDefault(); if (open) close(); else show(); } }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, [open, show, close]);
  return (
    <>
      <button
        type="button"
        className="inline-flex size-11 items-center justify-center rounded-full text-muted hover:bg-info"
        aria-label="Search US tools"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? "us-global-search-dialog" : undefined}
        onClick={show}
      >
        <Search className="size-5" />
      </button>
      {open ? <SearchDialog items={items} onClose={close} /> : null}
    </>
  );
}
