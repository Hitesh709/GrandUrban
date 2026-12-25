#!/usr/bin/env node
/**
 * GrandUrban static-game QA.
 * Run from repository root: node scripts/audit-games.mjs
 * Checks real game pages, HTML structure, IDs, and resolvable local assets.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const gamesDir = path.join(root, 'games');
const errors = [];
const warnings = [];

if (!fs.existsSync(gamesDir) || !fs.statSync(gamesDir).isDirectory()) {
  console.error('FAIL: games/ directory not found.');
  process.exit(1);
}

const files = fs.readdirSync(gamesDir).filter(name => /\.html?$/i.test(name)).sort();
if (!files.length) {
  console.error('FAIL: games/ contains no HTML game pages.');
  process.exit(1);
}

let scripts = 0;
let inlineScriptsChecked = 0;
const syntaxTempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'grandurban-js-'));
for (const name of files) {
  const file = path.join(gamesDir, name);
  const html = fs.readFileSync(file, 'utf8');

  if (!/<html(?:\s|>)/i.test(html)) errors.push(`Missing <html> root: games/${name}`);
  if (!/<head(?:\s|>)/i.test(html) || !/<body(?:\s|>)/i.test(html)) errors.push(`Missing head/body: games/${name}`);
  if (!/<title(?:\s|>)/i.test(html)) errors.push(`Missing page title: games/${name}`);
  if (!/<script(?:\s|>)/i.test(html)) warnings.push(`No script element found: games/${name}`);
  else scripts++;

  // Validate inline JavaScript syntax using Node's parser (no browser globals executed).
  for (const [index, match] of [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)].entries()) {
    if (/\\bsrc\\s*=/i.test(match[1]) || !match[2].trim()) continue;
    const jsPath = path.join(syntaxTempDir, `${name.replace(/[^a-z0-9_-]/gi, '_')}-${index}.js`);
    fs.writeFileSync(jsPath, match[2]);
    const parsed = spawnSync(process.execPath, ['--check', jsPath], { encoding: 'utf8' });
    inlineScriptsChecked++;
    if (parsed.status !== 0) errors.push(`JavaScript syntax error in games/${name} inline script ${index + 1}: ${(parsed.stderr || parsed.stdout).trim()}`);
  }

  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map(match => match[1]);
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) warnings.push(`Repeated DOM id "${id}" in games/${name}`);
    seen.add(id);
  }

  for (const match of html.matchAll(/(?:src|href)=["']([^"'#]+)["']/gi)) {
    const ref = match[1].trim();
    if (!ref || /^(?:https?:|data:|javascript:|mailto:|tel:|\/\/)/i.test(ref)) continue;
    const cleanRef = decodeURIComponent(ref.split(/[?#]/)[0]);
    // Site-root URLs (/assets/...) resolve from repository root; relative URLs
    // (e.g. ../assets/...) resolve from the game's own directory.
    const local = cleanRef.startsWith('/')
      ? path.resolve(root, cleanRef.slice(1))
      : path.resolve(path.dirname(file), cleanRef);
    if (!local.startsWith(root + path.sep) && local !== root) {
      errors.push(`Local reference escapes repository "${ref}" in games/${name}`);
    } else if (!fs.existsSync(local)) {
      errors.push(`Broken local reference "${ref}" in games/${name}`);
    }
  }
}

const indexPath = path.join(root, 'index.html');
if (!fs.existsSync(indexPath)) errors.push('Missing root index.html');
else {
  const index = fs.readFileSync(indexPath, 'utf8');
  for (const name of files) {
    if (!index.includes(name)) warnings.push(`Game not referenced by index.html: ${name}`);
  }
}

fs.rmSync(syntaxTempDir, { recursive: true, force: true });\nconsole.log(`GrandUrban QA: ${files.length} game pages inspected; ${scripts} contain scripts; ${inlineScriptsChecked} inline scripts syntax-checked; ${warnings.length} warning(s); ${errors.length} error(s).`);
for (const warning of warnings) console.warn('WARN:', warning);
for (const error of errors) console.error('ERROR:', error);
if (errors.length) process.exit(1);
console.log('PASS: game pages, titles, and local references are valid.');
