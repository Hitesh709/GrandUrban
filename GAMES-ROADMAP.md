# GrandUrban: 1,000 First-Party Hosted Games

## Current status
- Game portal: existing `index.html`
- Original playable game: `neon-rush.html`
- First-party manifest: `game-library.json`
- Generic local game player: `play.html?game=neon-rush`
- Current verified first-party playable count: **1** (Neon Rush)
- Target: 1,000 games hosted and playable on GrandUrban

## Game packaging convention
1. Give every game a unique lowercase ID (letters, digits, hyphens).
2. Place its self-contained HTML5 build at `games/<id>/index.html` (or another static entry path).
3. Add metadata to `game-library.json`: id, title, genre, description, entry, thumbnail, status, controls and tags.
4. Mark `status` as `playable` only after verifying that the game runs locally on GrandUrban, works on desktop/mobile as intended, and has no external portal dependency.
5. Use `play.html?game=<id>` to load manifest-listed games inside GrandUrban.
6. Keep source assets, licenses and credits with each game. Only add original games or content whose license explicitly permits redistribution/hosting.

## Scaling plan
- Batch 1: common player/catalog foundation + smoke-test a few original HTML5 games.
- Batches 2–10: build and test original games across racing, arcade, puzzle, sports, strategy, casual and action genres.
- Continue adding games in small verified batches; automated checks should validate manifest IDs, entry paths, file existence, and playable status.
- For large assets, keep game packages static and use a CDN/object storage later; the manifest and game player can remain on the website.

## Important
A library entry or genre collection is not itself a playable game. Count only games with their own hosted game build and verified play flow. Do not claim 1,000 hosted games until all 1,000 packages are actually present and tested.
