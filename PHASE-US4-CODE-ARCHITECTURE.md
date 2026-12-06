# Phase US-4 — Code architecture (US regulation layer)

## Layering

```text
KR routes ──► lib/calculations/* engines (unchanged KEC paths)
US routes ──► lib/us/group-{a,b,c}-tools shells
              lib/us/regulation/* (sources, guards)
              isKecReviewAllowed('US') === false
```

## Regulation module (`lib/us/regulation/`)

| File | Role |
|------|------|
| `types.ts` | `SourceVerificationStatus`, `ReusePermissionStatus`, jurisdiction records |
| `nec-sources.ts` | Curated `US_REGULATION_SOURCES`, `US_JURISDICTIONS` (default UNKNOWN) |
| `guard.ts` | `isNecTableEmbedAllowed()` → **false**; `necRuleActivation()` inactive until verified |

## Group C (`lib/us/group-c-tools.ts`)

- Maps KR `engines[slug]` through English presentation (`runGroupC`).
- **No** NEC ampacity/fill tables embedded.
- Catalog `publicationStatus=blocked` for `GROUP_C_BLOCKED`.

## New physical tool

- `lib/us/conduit-fill-physical.ts` + `/us/tools/electrical/conduit-fill-physical` (user areas only).

## Publication

- `indexable: false`, `review` for implemented Group C only.
- KR sitemap tests unchanged.