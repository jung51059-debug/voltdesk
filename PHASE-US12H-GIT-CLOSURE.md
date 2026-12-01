# Phase US-12H — Git closure

- **Pre-US-12H HEAD**: `e628fc1585ee271b3ae8d953d2f27e58e83428a9`
- **Closure commit**: `77ad78164c06202a3a1a3cc4f4f63ed2f7ab7759` (`feat(ampory): finalize KR and US calculator expansion`)
- **Vercel Git**: `jung51059-debug/voltdesk` → Production branch **main** (push may trigger auto deploy)
- **Manual Production** verified: `dpl_DUh46jiMtBssRarZ7Hr2Ue2Ha9Ew` with runtime public env

## Commit policy
- Exclude: `.env`, tokens, large LH traces, `stage-production/`, personal PDF/PNG marketing assets
- Include: application source, `PHASE-US12H-*`, `PHASE-US12-FINAL-PROJECT-CLOSURE.md`, selected `artifacts/us12h/*.json` summaries

## Push status
- **Push deferred**: Vercel links `jung51059-debug/voltdesk` `main` → auto Production deploy (default `npm run build`, not stage `us12h-build-proof`).
- Verified Production remains **`dpl_DUh46jiMtBssRarZ7Hr2Ue2Ha9Ew`** until a deliberate Git deploy is smoke-tested (HTTP 227 + US50).
