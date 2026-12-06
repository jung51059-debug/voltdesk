# Production build failure notes (US-3 continuation)

**Date:** 2026-11-24  
**Symptom:** `npm run build` exited code 1; webpack worker stack referenced `WasmHash.update` on minified bundle output (multi‑MB single line), not a TypeScript diagnostic.

## Confirmed

- `npx tsc --noEmit`: **pass**
- Vitest (760+): **pass** with sources unchanged
- Failure **reproduced** after interrupted/partial builds; **resolved** after deleting **only** the `.next` directory and rebuilding
- No application source files were removed; uncommitted US-0–US-3 work preserved

## Not the cause

- TypeScript compile errors (checked separately)
- Route Group layout split (`app/(kr)/layout.tsx`, `app/us/layout.tsx`) — build succeeds after clean cache

## Intermittent factors

- Concurrent `next start` on port 3998 + overlapping `next build` (file lock / partial write)
- Filtered build log piped through PowerShell `Select-String` buffering huge webpack chunks

## Required remediation

1. Stop local `next start` before production build when possible  
2. `Remove-Item -Recurse -Force .next` (cache only)  
3. `npm run build`  
4. Verify with Vitest + lint

## Preview CDN

Not validated locally; remains a post-approval Preview checklist item (US-3 §14).