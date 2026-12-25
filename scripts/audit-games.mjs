#!/usr/bin/env node
/**
 * GrandUrban game library QA audit.
 * Run from repository root: node scripts/audit-games.mjs
 * Checks manifest paths, duplicate IDs/URLs, HTML basics, and polish-kit adoption.
 */
import fs from 'node:fs';
import path from 'node:path';

const manifestPath = path.resolve('game-library.json');
if (!fs.existsSync(manifestPath)) {
  console.error('FAIL: game-library.json not found in repository root.');
  process.exit(1);
}
let manifest;
try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); }
catch (e) { console.error('FAIL: invalid JSON manifest:', e.message); process.exit(1); }

const games = Array.isArray(manifest) ? manifest : (manifest.games || manifest.library || []);
if (!Array.isArray(games) || games.length === 0) {
  console.error('FAIL: manifest has no recognized non-empty games array.');
  process.exit(1);
}
const errors = [], warnings = [], ids = new Set(), urls = new Set();
let existing = 0, missing = 0, htmlCount = 0, polished = 0;
for (const [i, game] of games.entries()) {
  const id = String(game.id ?? game.slug ?? game.title ?? i);
  const entry = game.entry ?? game.url ?? game.path ?? game.href;
  if (!entry) { warnings.push(`Game #${i + 1} (${id}) has no entry/path field.`); continue; }
  if (ids.has(id)) errors.push(`Duplicate game ID/title: ${id}`);
  ids.add(id);
  if (urls.has(entry)) errors.push(`Duplicate game entry: ${entry}`);
  urls.add(entry);
  const local = String(entry).replace(/^\//, '').split(/[?#]/)[0];
  if (/^https?:\/\//i.test(local)) { warnings.push(`External game URL not checked locally: ${entry}`); continue; }
  if (!fs.existsSync(local)) { missing++; errors.push(`Missing game file: ${entry}`); continue; }
  existing++;
  if (local.endsWith('.html') || local.endsWith('.htm')) {
    htmlCount++;
    const html = fs.readFileSync(local, 'utf8');
    if (!/<html[\s>]/i.test(html)) warnings.push(`No <html> root found: ${entry}`);
    if (!/<title[\s>]/i.test(html)) warnings.push(`Missing page title: ${entry}`);
    if (html.includes('/assets/game-polish.js') || html.includes('assets/game-polish.js')) polished++;
    else warnings.push(`Polish kit not integrated: ${entry}`);
  }
}
console.log(`GrandUrban QA: ${games.length} manifest entries; ${existing} local files found; ${missing} missing; ${htmlCount} HTML pages; ${polished} pages using polish kit.`);
for (const warning of warnings) console.warn('WARN:', warning);
for (const error of errors) console.error('ERROR:', error);
if (errors.length) process.exit(1);
console.log('PASS: no missing files or duplicate IDs/entries detected.');
