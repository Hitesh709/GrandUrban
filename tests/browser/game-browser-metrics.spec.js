import { test, expect } from '@playwright/test';

const games = [
  'aqua-velocity.html',
  'asteroid-ace.html',
  'baseball-blast.html',
  'bass-bounce.html',
  'battle-bots-arena.html',
  'beat-drop.html',
  'block-shift.html',
  'bouncer-3000.html',
  'bowling-boss.html',
  'bubble-burst.html',
  'cafe-dash.html',
  'candy-canyon.html',
  'castle-quest.html',
  'circuit-courier.html',
  'cloud-climber.html',
  'coin-cascade.html',
  'color-circuit.html',
  'color-clash.html',
  'cosmic-blaster.html',
  'cricket-smash.html',
  'crystal-caverns.html',
  'dance-lights.html',
  'deep-sea-dive.html',
  'desert-dash.html',
  'dragon-flight.html',
  'drum-dash.html',
  'echo-keys.html',
  'final-orbit.html',
  'flipper-frenzy.html',
  'frostbound.html',
  'fruit-frenzy.html',
  'gem-pop.html',
  'goal-rush.html',
  'gravity-breaker.html',
  'grid-commander.html',
  'hex-wars.html',
  'hexa-hive.html',
  'hoop-hero.html',
  'idle-planet.html',
  'jungle-jumper.html',
  'kingdom-keeper.html',
  'laser-labyrinth.html',
  'laser-legends.html',
  'lava-leap.html',
  'lost-temple.html',
  'lunar-loop.html',
  'maze-runner.html',
  'mech-mayhem.html',
  'melody-match.html',
  'meteor-miner.html',
  'mind-maze.html',
  'mini-dungeon.html',
  'mini-golf-galaxy.html',
  'mirror-match.html',
  'moon-boots.html',
  'mystic-forest.html',
  'neon-drift.html',
  'ninja-neon.html',
  'nitro-rush.html',
  'number-nexus.html',
  'one-more-turn.html',
  'orbital-outpost.html',
  'paddle-panic.html',
  'paper-plane.html',
  'penalty-pro.html',
  'pixel-parkour.html',
  'pixel-rally.html',
  'pocket-chess.html',
  'pocket-farm.html',
  'polar-expedition.html',
  'portal-pairs.html',
  'prism-path.html',
  'quick-draw.html',
  'resource-rush.html',
  'retro-invaders.html',
  'rhythm-rocket.html',
  'robo-rampage.html',
  'robot-rescue.html',
  'shadow-strike.html',
  'signal-siege.html',
  'skate-street.html',
  'sky-temple.html',
  'skyline-sprint.html',
  'snake-nova.html',
  'sound-sprint.html',
  'stack-master.html',
  'star-catcher.html',
  'star-defender.html',
  'street-racer-x.html',
  'subzero-station.html',
  'switch-storm.html',
  'synth-runner.html',
  'tap-titan.html',
  'tempo-twins.html',
  'tennis-blitz.html',
  'tile-tactician.html',
  'time-traveler.html',
  'tiny-titan.html',
  'tower-stack.html',
  'tower-tactics.html',
  'treasure-trail.html',
  'turbo-tunnel.html',
  'volcano-escape.html',
  'volley-vortex.html',
  'word-wizard.html'
];

for (const file of games) {
  test(`collect browser FPS, long tasks, heap sample: ${file}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:4173/games/${file}`, { waitUntil: 'domcontentloaded' });
    const metrics = await page.evaluate(async () => {
      const frames = [];
      let last = 0;
      let longTasks = 0;
      const observer = 'PerformanceObserver' in window
        ? new PerformanceObserver(list => { longTasks += list.getEntries().length; })
        : null;
      try { observer?.observe({ type: 'longtask', buffered: true }); } catch {}
      const sample = t => {
        if (last) frames.push(t - last);
        last = t;
        if (t - window.__fpsStart < 3000) requestAnimationFrame(sample);
      };
      window.__fpsStart = performance.now();
      requestAnimationFrame(sample);
      await new Promise(r => setTimeout(r, 3200));
      observer?.disconnect();
      const sorted = [...frames].sort((a,b)=>a-b);
      const avgFrameMs = frames.length ? frames.reduce((a,b)=>a+b,0)/frames.length : 0;
      const p95FrameMs = sorted.length ? sorted[Math.floor(sorted.length*.95)] : 0;
      const heap = performance.memory?.usedJSHeapSize ?? null;
      return { frameCount: frames.length, avgFps: avgFrameMs ? 1000/avgFrameMs : 0, p95FrameMs, longTasks, heapUsedBytes: heap };
    });
    expect(metrics.frameCount).toBeGreaterThan(20);
    expect(metrics.avgFps, `FPS below 15 on CI runner for ${file}`).toBeGreaterThan(15);
    expect(errors, `JS runtime errors on ${file}`).toEqual([]);
    test.info().annotations.push({ type: 'browser-metrics', description: JSON.stringify(metrics) });
  });
}
