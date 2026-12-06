# Phase US-4 — Blocked items

## Group C — Type 4 (catalog `blocked`)

| Slug | Reason |
|------|--------|
| `cable-sizing` | KEC/NEC table sizing; needs verified ampacity tables |
| `breaker-current` | Device rating + NEC coordination |
| `earth-conductor` | Adiabatic + code minima tables |
| `spd-helper` | Installation class rules |
| `panel-schedule` | Workspace / NEC schedule integration → US-6 |

## Group D (unchanged hold)

`power-strip-capacity`, `sensor-calibration`, `arc-flash`, `lightning-risk` — high-risk / checklist; no US-4 implementation.

## Group B workspace (US-3 doc retained)

`load-flow`, `sld`, `load-schedule`, `cable-schedule` — see `PHASE-US3-BLOCKED-WORKSPACES.md`.

## NEC-new candidates

All NEC-table-dependent new calculators remain **blocked** until `BLOCKED_LICENSE` cleared.