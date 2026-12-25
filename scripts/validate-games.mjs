import fs from "node:fs";
import path from "node:path";

const manifestPath = "game-library.json";
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
if (!Array.isArray(manifest.games) || manifest.games.length === 0) {
  throw new Error("Manifest must contain a non-empty games array");
}
const ids = new Set();
const entries = new Set();
const playable = manifest.games.filter((game) => game.status === "playable");
for (const game of manifest.games) {
  if (!game.id || !game.title || !game.entry || !game.status) {
    throw new Error("Game entry missing id/title/entry/status: " + JSON.stringify(game));
  }
  if (ids.has(game.id)) throw new Error("Duplicate game id: " + game.id);
  ids.add(game.id);
  if (entries.has(game.entry)) throw new Error("Duplicate game entry path: " + game.entry);
  entries.add(game.entry);
  if (game.status === "playable") {
    const resolved = path.resolve(game.entry);
    if (!resolved.startsWith(path.resolve(".") + path.sep) || !fs.existsSync(resolved)) {
      throw new Error("Playable game entry missing or outside repository: " + game.entry);
    }
    if (!fs.statSync(resolved).isFile()) throw new Error("Game entry is not a file: " + game.entry);
  }
}
if (manifest.hostedCount !== playable.length) {
  throw new Error(`hostedCount ${manifest.hostedCount} does not match playable entries ${playable.length}`);
}
if (manifest.uniquePlayableGames !== playable.length) {
  throw new Error(`uniquePlayableGames ${manifest.uniquePlayableGames} does not match playable entries ${playable.length}`);
}
// Syntax-check inline JavaScript in every registered playable HTML build.\nfor (const game of playable) {\n  const source = fs.readFileSync(game.entry, "utf8");\n  const scripts = [...source.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)];\n  if (scripts.length === 0) throw new Error("Playable game has no inline script: " + game.entry);\n  for (let i = 0; i < scripts.length; i++) {\n    try { new Function(scripts[i][1]); }\n    catch (error) { throw new Error("JavaScript syntax error in " + game.entry + " inline script " + (i + 1) + ": " + error.message); }\n  }\n}\n\nif (!fs.existsSync("index.html") || !fs.existsSync("play.html") || !fs.existsSync("engine.js") || !fs.existsSync("progress.js")) {
  throw new Error("Portal launcher, player, or shared engine missing");
}
const progress = fs.readFileSync("progress.js", "utf8");
for (const api of ["getProfile", "setName", "getScore", "submitScore", "getLeaderboard", "unlock", "getAchievements"]) {
  if (!progress.includes(api)) throw new Error("Player progress API missing method: " + api);
}
const launcher = fs.readFileSync("play.html", "utf8");
if (!launcher.includes("progress.js") || !launcher.includes("GrandUrbanProgress")) {
  throw new Error("Game launcher does not load player progression API");
}
console.log(`GrandUrban validation passed: ${ids.size} unique IDs, ${playable.length} playable entries, all files and progress API present.`);

const signalSprint = fs.readFileSync("games/signal-sprint/index.html", "utf8");
if (!signalSprint.includes("submitScore('signal-sprint',score)") || !signalSprint.includes("signal-sprint-combo-10")) {
  throw new Error("Signal Sprint score or combo achievement integration missing");
}
const gridlock = fs.readFileSync("games/gridlock-escape/index.html", "utf8");
if (!gridlock.includes("submitScore('gridlock-escape'") || !gridlock.includes("gridlock-escape-first-win")) {
  throw new Error("Gridlock Escape win score or achievement integration missing");
}

const progressionGames = ["neon-rush.html", "bike-rush.html", "pixel-platformer.html", "retro-blaster.html", "tank-arena.html", "space-defender.html", "games/echo-maze/index.html", "games/orbital-gardener/index.html", "games/windline/index.html", "games/deep-core/index.html"];
for (const gamePath of progressionGames) {
  const source = fs.readFileSync(gamePath, "utf8");
  const directEngine = source.includes("GrandUrbanEngine.submitScore");
  const engineAlias = /\bE\s*=\s*GrandUrbanEngine\b/.test(source) && /\bE\.submitScore\s*\(/.test(source);
  if (!directEngine && !engineAlias) throw new Error(`Missing score submission or valid engine alias: ${gamePath}`);
}

const engine = fs.readFileSync("engine.js", "utf8");
if (!engine.includes("gameOver(data={})") || !engine.includes("grandurban-game-over")) {
  throw new Error("Shared engine game-over event integration missing");
}
const playerPage = fs.readFileSync("play.html", "utf8");
if (!playerPage.includes("grandurban-game-over") || !playerPage.includes('id="postgame"') || !playerPage.includes('id="next"')) {
  throw new Error("Post-game replay/next-game flow missing from player page");
}

const portal = fs.readFileSync("index.html", "utf8");
for (const feature of ["hostedShelf", "hostedLiveCount", "data-genre", "genre-wall"]) {
  if (!portal.includes(feature)) throw new Error("Landing page game discovery feature missing: " + feature);
}

const neonRush = fs.readFileSync("neon-rush.html", "utf8");
if (!neonRush.includes("GrandUrbanEngine.gameOver({score,won:false,reason:'crash'})")) {
  throw new Error("Neon Rush explicit game-over event integration missing");
}
if (engine.includes("if(r&&r.accepted)G.gameOver")) {
  throw new Error("Score submission must not trigger game-over event");
}

if (!neonRush.includes("Dramatic boost trails") || !neonRush.includes("Animated road-side neon pylons") || !neonRush.includes("Collectible-style score sparkles") || !neonRush.includes("boosting?'#ffd35a':'#12bde8'")) {
  throw new Error("Neon Rush visual upgrade hooks missing");
}

if (!neonRush.includes("Premium neon city backdrop") || !neonRush.includes("Perspective shoulders and reflective asphalt") || !neonRush.includes("layered twilight sky") || !neonRush.includes("createRadialGradient")) {
  throw new Error("Neon Rush premium cityscape graphics missing");
}

const bikeRush = fs.readFileSync("bike-rush.html", "utf8");
if (!bikeRush.includes("Animated dusk gradient") || !bikeRush.includes("Detailed glowing bike silhouette") || !bikeRush.includes("road glow and motion streaks") || !bikeRush.includes("horizon=x.createRadialGradient")) {
  throw new Error("Bike Rush visual upgrade hooks missing");
}

const pixelPlatformer = fs.readFileSync("pixel-platformer.html", "utf8");
if (!pixelPlatformer.includes("Candy-colored fantasy sky") || !pixelPlatformer.includes("Glowing platforms") || !pixelPlatformer.includes("Cute animated hero")) {
  throw new Error("Pixel Platformer visual upgrade hooks missing");
}

const retroBlaster = fs.readFileSync("retro-blaster.html", "utf8");
if (!retroBlaster.includes("Deep-space arcade scene") || !retroBlaster.includes("animated nebula, stars, planets and laser bloom") || !retroBlaster.includes("g.createRadialGradient") || !retroBlaster.includes("g.shadowBlur=25")) {
  throw new Error("Retro Blaster visual upgrade hooks missing");
}

const tankArena = fs.readFileSync("tank-arena.html", "utf8");
if (!tankArena.includes("g.shadowBlur=player?18:10") || !tankArena.includes("ARENA CLEARED!") || !tankArena.includes("GrandUrbanEngine.gameOver({score,won:true,reason:'arena-cleared'})")) {
  throw new Error("Tank Arena visual/completion feedback missing");
}
const spaceDefender = fs.readFileSync("space-defender.html", "utf8");
if (!spaceDefender.includes("g.createLinearGradient") || !spaceDefender.includes("g.moveTo(-14,-7)") || !spaceDefender.includes("GALAXY SAVED!") || !spaceDefender.includes("GrandUrbanEngine.gameOver({score,won:true,reason:'wave-cleared'})")) {
  throw new Error("Space Defender visual/completion feedback missing");
}
