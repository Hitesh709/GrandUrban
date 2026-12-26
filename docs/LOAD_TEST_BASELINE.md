# GrandUrban load testing — baseline

Baseline started: 2026-12-26  
Repository: `Hitesh709/GrandUrban`, branch `main`

## Repository discovery

- Inventory: 105 `games/*.html` pages.
- Catalog and game pages are committed as static files; root contains `index.html`, `assets/`, `games/`, `scripts/`, `.github/`, and QA/audit documentation.
- Existing GitHub Actions workflow `.github/workflows/ci.yml` runs `node scripts/audit-games.mjs`.
- Static audit validates game HTML roots/head/body/title, parses inline JS syntax with Node, warns on repeated IDs, checks local asset references, and checks that the root catalog references every game.
- Static CI is not browser execution, functional gameplay, performance profiling, multiplayer simulation, or load capacity verification.

## Test registry

See [LOAD_TEST_REGISTRY.csv](LOAD_TEST_REGISTRY.csv) for all 105 pages. Per-game browser gameplay QA and load tests are explicitly marked not run / blocked rather than passed.

## Baseline status

| Test area | Status | Evidence / blocker |
|---|---|---|
| Inventory | PASS | 105 HTML game pages enumerated from main tree |
| Static source QA | PASS (latest queried main CI) | Existing Node static audit workflow |
| Individual browser gameplay | NOT RUN | No browser test runner/device matrix executed in this task |
| Playwright smoke/regression | NOT CONFIGURED / NOT RUN | Repository has no Playwright config or browser test suite in current tree |
| k6/API load | NOT RUN | No confirmed staging base URL or API workload target supplied; current root/game assets appear static |
| 100–100,000 simulated players | NOT RUN | No safe staging target, runner capacity, or load infrastructure established |
| Multiplayer/WebSocket load | NOT APPLICABLE / UNVERIFIED | No server-synchronized game service identified in repository discovery |
| CPU/RAM/DB metrics | NOT MEASURED | No load environment/observability access established |
| Production capacity | UNKNOWN | Must not infer from static CI or catalog size |

## Required safe next inputs / setup

- A dedicated staging URL and confirmation that it is owned/authorized for testing.
- Hosting/provider and resource limits for the staging deployment.
- If backend/session/score APIs exist outside this repository, their endpoint map and test credentials (never secrets committed to Git).
- A load-test runner sized to the target; 100k virtual users may require distributed generators and staged ramp-up.
- Browser/device baseline for representative game startup, input latency, FPS, and memory measurements.

## Safe test sequence

1. Run static QA and build/deploy checks on every commit.
2. Add Playwright catalog navigation and per-game launch smoke tests; build a registry-based game-specific suite with manual interaction where a game cannot be safely automated.
3. Profile representative browser games separately (startup, FPS, heap growth, input delay) and long-session/restart cycles.
4. Determine whether the deployment serves only static content or has dynamic APIs, accounts, persistence, multiplayer services, or server-side score submission.
5. Load test only the identified staging services with a gradual ramp (1, 10, 50, 100, 250, 500, 1,000 users per game as requested), stopping automatically on error/latency/resource thresholds.
6. Scale the workload across distributed runners only after smaller stages pass; report measured user counts, RPS, p50/p95/p99, error rate, server/DB/network metrics, and runner saturation.

## Reporting rules

- Static CI pass does not mark browser or load stages as passed.
- Browser virtual users and backend virtual users are separate measurements.
- Do not claim 10k/25k/50k/100k capacity until the corresponding real test has completed successfully.
- Do not run stress tests against production without explicit scope, rate limits, and a controlled window.
