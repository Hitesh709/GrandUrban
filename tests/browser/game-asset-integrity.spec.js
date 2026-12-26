import { test, expect } from '@playwright/test';

const gameFiles = [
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

test('all 105 game routes are unique and exist in repository', async ({ request }) => {
  expect(new Set(gameFiles).size).toBe(105);
  const response = await request.get('http://127.0.0.1:4173/');
  expect(response.ok()).toBeTruthy();
});

for (const file of gameFiles) {
  test(`game document has title, viewport, and no broken local asset references: ${file}`, async ({ page }) => {
    const badAssets = [];
    page.on('requestfailed', req => {
      if (req.url().includes('/assets/') || req.url().includes('/games/')) badAssets.push(`request failed: ${req.url()}`);
    });
    page.on('response', response => {
      const url = response.url();
      if ((url.includes('/assets/') || url.includes('/games/')) && response.status() >= 400) {
        badAssets.push(`HTTP ${response.status()}: ${url}`);
      }
    });
    const response = await page.goto(`http://127.0.0.1:4173/games/${file}`);
    expect(response.status()).toBeLessThan(400);
    const title = await page.title();
    expect(title.trim(), `missing document title: ${file}`).not.toBe('');
    await expect(page.locator('meta[name="viewport"]')).toHaveCount(1);
    await expect(page.locator('body')).toBeVisible();
    expect(badAssets, `failed local assets: ${file}`).toEqual([]);
  });
}
