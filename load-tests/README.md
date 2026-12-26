# GrandUrban staging performance test

## Safety first
- Do not point load tests at production, public shared hosting, or a third-party game host.
- Use an isolated staging deployment with permission to generate synthetic traffic.
- Start at 1–5 VUs; this workflow's default staged run tops out at 50 VUs.
- Get owner/operator approval before raising traffic or testing APIs, login, writes, or database operations.
- Abort if error rate exceeds 2%, p95 latency exceeds 1.5 seconds, CPU stays above 85%, memory exceeds 85%, or the staging service becomes unstable.

## k6 smoke-load run
Install k6, then run:
```sh
STAGING_BASE_URL=https://your-staging-host.example CONFIRM_STAGING_LOAD=YES k6 run load-tests/k6/staging-smoke.js
```
The script validates HTTPS and a responding root page, then samples all 105 static game routes under a 1/5/10/25/50 virtual-user ramp.

It reports HTTP request duration (p50/p95/p99), request rate, errors, checks, and a custom page latency metric. This is route-fetch load, not simulated interactive players or browser rendering.

## CPU, RAM, FPS, and browser metrics
k6 does not measure the target host's CPU/RAM or client FPS. Capture server-side CPU/RAM from the staging host's monitoring (e.g. process/container metrics or Prometheus) during the run. Use Playwright browser profiling on a controlled test runner to measure FPS/frame intervals, JS heap (where supported), page errors, and long tasks. Record test-runner CPU/RAM separately from server resource usage.

## Results
Keep a dated run report with staging commit SHA, target, ramp, duration, request count, error rate, p95/p99, CPU/RAM peak, browser FPS, and known limitations. Never claim a concurrency capacity from a single static-route smoke run.
