# GrandUrban — Batch 1 Game Audit & Upgrade Log (Games 1–10)

Date: 2026-12-25
Scope: first ten catalog entries, read directly from `assets/game-catalog.json` and their individual HTML implementations on `main`.
Status: source audit completed; gameplay upgrade/validation remains in progress. This is not a claim of 90+ quality or completed browser QA.

## Audit rubric (initial source-only score / 100)
- Gameplay depth & progression 30
- Mechanics / genre fit 20
- Presentation & audio 15
- Controls / accessibility 15
- Stability / persistence 10
- UX / clarity 10

Scores are provisional static-code assessments, not playtest scores.

| # | Game | Genre / current loop | Findings | Initial score |
|---|---|---|---|---:|
| 1 | Circuit Courier | Six-lane traffic dodge + energy-cell pickups | Has score/level HUD, pause/restart and best-score display; best score is read but not updated on game over; level shown from score but spawn/speed progression is only shallow. | 46 |
| 2 | Neon Drift | Free horizontal steering, falling barriers/orbs | Has score, speed HUD, pause/restart, drag steering and best display; best score is not persisted after a run; obstacle spawn and difficulty are basic. | 49 |
| 3 | Turbo Tunnel | Three-lane dodge + chip pickups | Has score/chips/best, pause/restart; best value is read but not saved on crash; score increases every frame and movement/obstacle tuning is simplistic. | 47 |
| 4 | Skyline Sprint | Horizontal platform runner with jump and collectible stars | Fixed short platform/star layout, rudimentary collision, no pause, no persistent best update; movement continues through a single simple loop. | 43 |
| 5 | Street Racer X | Three-lane traffic dodge + nitro pickups | Score/nitro/best UI; basic random lane objects; no real boost/heat management despite genre promise, best score handling requires checking full source beyond static snippets. | 45 |
| 6 | Pixel Rally | Three-lane runner with flags and a held boost action | Main rendered road is three lanes; conditional alternate track is dead code; boost increases score/speed but no dirt-road steering/rally handling; no persistent best shown in source. | 38 |
| 7 | Nitro Rush | Three-lane dodge with boost flag and pickups | Advertised heat management is absent; boost has no resource/heat penalty; no pause or best persistence; lane-runner mechanics overlap other titles. | 37 |
| 8 | Desert Dash | Three-lane runner with relics and hazard collision | Advertised jump runner is implemented as lane switching; no cactus-specific jump/grounding; no best persistence or pause; action control is inconsistent with title copy. | 35 |
| 9 | Lunar Loop | Circular orbit visual with lane-based hazards | Player/object logic uses three discrete lanes while visual implies orbit rings; ring switching is cyclic lane change, not radial orbit mechanic; no pause/best persistence. | 36 |
| 10 | Aqua Velocity | Three-lane runner with bubble pickups and coral hazards | Visual is underwater but gameplay is generic lane switching; action control toggles boost, not swim depth; no pause/best persistence. | 35 |

## Shared technical observations
- All ten pages are standalone HTML/Canvas games and load `/assets/game-polish.js`.
- Most loops use uncapped `requestAnimationFrame` with frame-count-based spawning/speed, so difficulty varies with display refresh rate.
- Several games advertise mechanics not present in their code (notably jump/heat/orbit/depth).
- The shared polish asset improves presentation, button feedback, a sound toggle and canvas labels, but is not a substitute for genre-specific gameplay.
- Browser gameplay, keyboard/touch device QA, accessibility audit, and CI run have not been performed in this batch.

## Upgrade order
1. Correct misleading control/in-game descriptions and replace dead-code/placeholder mechanics.
2. Add frame-rate-independent delta-time updates and safe pause/resume behavior.
3. Add coherent game-specific mechanics, progression, score/best persistence, and feedback.
4. Run static checks, then browser playtests; revise scores only with evidence.

## Batch 1 acceptance
- [x] Inventory and source-level review of games 1–10
- [x] Document specific per-game gaps and baseline scores
- [x] Shared arcade framework upgrade committed (persistent best-score tracking; per-game mechanic overhaul remains deferred)
- [ ] Automated tests / syntax checks (not run locally)
- [ ] Browser gameplay and responsive validation (not run)
- [ ] Re-score after validation
