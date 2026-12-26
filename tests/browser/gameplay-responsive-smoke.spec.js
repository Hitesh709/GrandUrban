import { test, expect } from '@playwright/test';

const games = [
  'games/aqua-velocity.html',
  'games/asteroid-ace.html',
  'games/baseball-blast.html',
  'games/bass-bounce.html',
  'games/battle-bots-arena.html',
  'games/beat-drop.html',
  'games/block-shift.html',
  'games/bouncer-3000.html',
  'games/bowling-boss.html',
  'games/bubble-burst.html',
  'games/cafe-dash.html',
  'games/candy-canyon.html',
  'games/castle-quest.html',
  'games/circuit-courier.html',
  'games/cloud-climber.html',
  'games/coin-cascade.html',
  'games/color-circuit.html',
  'games/color-clash.html',
  'games/cosmic-blaster.html',
  'games/cricket-smash.html',
  'games/crystal-caverns.html',
  'games/dance-lights.html',
  'games/deep-sea-dive.html',
  'games/desert-dash.html',
  'games/dragon-flight.html',
  'games/drum-dash.html',
  'games/echo-keys.html',
  'games/final-orbit.html',
  'games/flipper-frenzy.html',
  'games/frostbound.html',
  'games/fruit-frenzy.html',
  'games/gem-pop.html',
  'games/goal-rush.html',
  'games/gravity-breaker.html',
  'games/grid-commander.html',
  'games/hex-wars.html',
  'games/hexa-hive.html',
  'games/hoop-hero.html',
  'games/idle-planet.html',
  'games/jungle-jumper.html',
  'games/kingdom-keeper.html',
  'games/laser-labyrinth.html',
  'games/laser-legends.html',
  'games/lava-leap.html',
  'games/lost-temple.html',
  'games/lunar-loop.html',
  'games/maze-runner.html',
  'games/mech-mayhem.html',
  'games/melody-match.html',
  'games/meteor-miner.html',
  'games/mind-maze.html',
  'games/mini-dungeon.html',
  'games/mini-golf-galaxy.html',
  'games/mirror-match.html',
  'games/moon-boots.html',
  'games/mystic-forest.html',
  'games/neon-drift.html',
  'games/ninja-neon.html',
  'games/nitro-rush.html',
  'games/number-nexus.html',
  'games/one-more-turn.html',
  'games/orbital-outpost.html',
  'games/paddle-panic.html',
  'games/paper-plane.html',
  'games/penalty-pro.html',
  'games/pixel-parkour.html',
  'games/pixel-rally.html',
  'games/pocket-chess.html',
  'games/pocket-farm.html',
  'games/polar-expedition.html',
  'games/portal-pairs.html',
  'games/prism-path.html',
  'games/quick-draw.html',
  'games/resource-rush.html',
  'games/retro-invaders.html',
  'games/rhythm-rocket.html',
  'games/robo-rampage.html',
  'games/robot-rescue.html',
  'games/shadow-strike.html',
  'games/signal-siege.html',
  'games/skate-street.html',
  'games/sky-temple.html',
  'games/skyline-sprint.html',
  'games/snake-nova.html',
  'games/sound-sprint.html',
  'games/stack-master.html',
  'games/star-catcher.html',
  'games/star-defender.html',
  'games/street-racer-x.html',
  'games/subzero-station.html',
  'games/switch-storm.html',
  'games/synth-runner.html',
  'games/tap-titan.html',
  'games/tempo-twins.html',
  'games/tennis-blitz.html',
  'games/tile-tactician.html',
  'games/time-traveler.html',
  'games/tiny-titan.html',
  'games/tower-stack.html',
  'games/tower-tactics.html',
  'games/treasure-trail.html',
  'games/turbo-tunnel.html',
  'games/volcano-escape.html',
  'games/volley-vortex.html',
  'games/word-wizard.html'
];

for (const path of games) {
  test(`gameplay page remains responsive after start/action: ${path}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:4173/${path}`);
    await expect(page.locator('body')).toBeVisible();
    await expect(page.locator('canvas, button, [role="button"], input').first()).toBeVisible();

    const start = page.locator('button:visible').filter({ hasText: /start|play|begin|launch|new game|start game|start mission/i }).first();
    if (await start.count()) {
      await start.click({ timeout: 3000, force: true });
      await page.waitForTimeout(150);
    }

    const action = page.locator('button:visible').filter({ hasText: /action|swing|fire|jump|move|shoot|tap|play|roll|hit|go|start|up|down|left|right/i }).first();
    if (await action.count()) {
      await action.click({ timeout: 3000, force: true });
      await page.waitForTimeout(150);
    } else {
      await page.keyboard.press('Space').catch(() => {});
      await page.waitForTimeout(150);
    }

    expect(errors, `runtime errors in ${path}`).toEqual([]);
  });
}
