import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const errorRate = new Rate('http_error_rate');
const pageLatency = new Trend('game_page_latency_ms', true);
const baseUrl = (__ENV.STAGING_BASE_URL || '').replace(/\/$/, '');
const allowLoad = __ENV.CONFIRM_STAGING_LOAD === 'YES';

export const options = {
  scenarios: {
    staged_ramp: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '30s', target: 5 },
        { duration: '60s', target: 10 },
        { duration: '60s', target: 25 },
        { duration: '60s', target: 50 },
        { duration: '30s', target: 0 },
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.02'],
    http_req_duration: ['p(95)<1500', 'p(99)<3000'],
    http_error_rate: ['rate<0.02'],
    game_page_latency_ms: ['p(95)<2000'],
  },
  tags: { test_type: 'staging-smoke-load' },
};

const games = [
  '/games/aqua-velocity.html',
  '/games/asteroid-ace.html',
  '/games/baseball-blast.html',
  '/games/bass-bounce.html',
  '/games/battle-bots-arena.html',
  '/games/beat-drop.html',
  '/games/block-shift.html',
  '/games/bouncer-3000.html',
  '/games/bowling-boss.html',
  '/games/bubble-burst.html',
  '/games/cafe-dash.html',
  '/games/candy-canyon.html',
  '/games/castle-quest.html',
  '/games/circuit-courier.html',
  '/games/cloud-climber.html',
  '/games/coin-cascade.html',
  '/games/color-circuit.html',
  '/games/color-clash.html',
  '/games/cosmic-blaster.html',
  '/games/cricket-smash.html',
  '/games/crystal-caverns.html',
  '/games/dance-lights.html',
  '/games/deep-sea-dive.html',
  '/games/desert-dash.html',
  '/games/dragon-flight.html',
  '/games/drum-dash.html',
  '/games/echo-keys.html',
  '/games/final-orbit.html',
  '/games/flipper-frenzy.html',
  '/games/frostbound.html',
  '/games/fruit-frenzy.html',
  '/games/gem-pop.html',
  '/games/goal-rush.html',
  '/games/gravity-breaker.html',
  '/games/grid-commander.html',
  '/games/hex-wars.html',
  '/games/hexa-hive.html',
  '/games/hoop-hero.html',
  '/games/idle-planet.html',
  '/games/jungle-jumper.html',
  '/games/kingdom-keeper.html',
  '/games/laser-labyrinth.html',
  '/games/laser-legends.html',
  '/games/lava-leap.html',
  '/games/lost-temple.html',
  '/games/lunar-loop.html',
  '/games/maze-runner.html',
  '/games/mech-mayhem.html',
  '/games/melody-match.html',
  '/games/meteor-miner.html',
  '/games/mind-maze.html',
  '/games/mini-dungeon.html',
  '/games/mini-golf-galaxy.html',
  '/games/mirror-match.html',
  '/games/moon-boots.html',
  '/games/mystic-forest.html',
  '/games/neon-drift.html',
  '/games/ninja-neon.html',
  '/games/nitro-rush.html',
  '/games/number-nexus.html',
  '/games/one-more-turn.html',
  '/games/orbital-outpost.html',
  '/games/paddle-panic.html',
  '/games/paper-plane.html',
  '/games/penalty-pro.html',
  '/games/pixel-parkour.html',
  '/games/pixel-rally.html',
  '/games/pocket-chess.html',
  '/games/pocket-farm.html',
  '/games/polar-expedition.html',
  '/games/portal-pairs.html',
  '/games/prism-path.html',
  '/games/quick-draw.html',
  '/games/resource-rush.html',
  '/games/retro-invaders.html',
  '/games/rhythm-rocket.html',
  '/games/robo-rampage.html',
  '/games/robot-rescue.html',
  '/games/shadow-strike.html',
  '/games/signal-siege.html',
  '/games/skate-street.html',
  '/games/sky-temple.html',
  '/games/skyline-sprint.html',
  '/games/snake-nova.html',
  '/games/sound-sprint.html',
  '/games/stack-master.html',
  '/games/star-catcher.html',
  '/games/star-defender.html',
  '/games/street-racer-x.html',
  '/games/subzero-station.html',
  '/games/switch-storm.html',
  '/games/synth-runner.html',
  '/games/tap-titan.html',
  '/games/tempo-twins.html',
  '/games/tennis-blitz.html',
  '/games/tile-tactician.html',
  '/games/time-traveler.html',
  '/games/tiny-titan.html',
  '/games/tower-stack.html',
  '/games/tower-tactics.html',
  '/games/treasure-trail.html',
  '/games/turbo-tunnel.html',
  '/games/volcano-escape.html',
  '/games/volley-vortex.html',
  '/games/word-wizard.html'
];

export function setup() {
  if (!baseUrl.startsWith('https://')) throw new Error('STAGING_BASE_URL must be an HTTPS staging URL');
  if (!allowLoad) throw new Error('Set CONFIRM_STAGING_LOAD=YES only after confirming this is your staging environment');
  const health = http.get(baseUrl + '/');
  if (!check(health, { 'staging responds': r => r.status >= 200 && r.status < 400 })) {
    throw new Error('Staging target did not pass preflight');
  }
  return { baseUrl };
}

export default function (data) {
  const path = games[Math.floor(Math.random() * games.length)];
  const start = Date.now();
  const res = http.get(data.baseUrl + path, { tags: { game_path: path } });
  pageLatency.add(Date.now() - start);
  errorRate.add(res.status >= 400 || res.status === 0);
  check(res, {
    'game page returns 2xx/3xx': r => r.status >= 200 && r.status < 400,
    'HTML content-type': r => String(r.headers['Content-Type'] || '').includes('text/html'),
  });
  sleep(1);
}
