# Phase US-4 — New calculator report

## Implemented (1)

### Conduit fill — physical areas (`conduit-fill-physical`)

- **Type:** Type 1 engineering (user-supplied geometry only)
- **Route:** `/us/tools/electrical/conduit-fill-physical`
- **Does not:** Apply NEC fill % limits or Chapter 9 areas
- **Tests:** `phase-us4-group-c.test.ts` conduit example

## Candidates reviewed (not implemented as NEC Type 3)

| Candidate | Decision |
|-----------|----------|
| Conduit fill (NEC %) | **Blocked** — tables license |
| Box fill | **Blocked** |
| Wire ampacity | Covered by **Type 2** `cable-ampacity` |
| Motor circuit NEC | **Blocked** — overlaps `motor-current` + tables |
| EGC/GEC sizing | **Blocked** |
| Residential load | **Blocked** — Art. 220 tables |
| Continuous load | **Blocked** |
| Ampacity adjustment | **Type 2** via user factors on `cable-ampacity` |
| Raceway size auto-pick | **Blocked** |