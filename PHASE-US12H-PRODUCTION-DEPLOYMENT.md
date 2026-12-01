# Phase US-12H — Production deployment

| Item | Value |
|------|-------|
| Project | ampory (`prj_yiJVIAEYHjzA3PALYFjtdfSRFW7a`) |
| Deployment | `dpl_DUh46jiMtBssRarZ7Hr2Ue2Ha9Ew` |
| URL | https://ampory.vercel.app |
| Prior failed deploy (US 404) | `dpl_kEotpvVjDijtKqNAGsNEVh2YFnNu` — superseded |

## Environment
- Production **runtime** `AMPORY_US_PUBLIC_ACCESS=true` (Vercel env; required for US public routes)
- `AMPORY_US_PREVIEW_PROTECTED` **not** set on Production
- Deploy path: CLI from `artifacts/us12h/stage-production` (not protected-preview promotion)

## Post-fix verification
- After env fix + redeploy: public HTTP **227/227**, held **22/22**, no Preview auth screen
