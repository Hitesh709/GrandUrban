#!/usr/bin/env node
/**
 * GrandUrban static-game QA.
 * Run from repository root: node scripts/audit-games.mjs
 * Checks the real games/ directory (the project has no game-library.json manifest),
 * basic HTML structure, page titles, script tags, and local asset references.
 */
import fs from 'node:fs';
import path from 'node:path';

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
  console.error('FAIL: games/ contains no HTML games.');
  process.exit(1);
}
const ids = new Set();
let scripts = 0;
for (const name of files) {
  const file = path.join(gamesDir, name);
  const html = fs.readFileSync(file, 'utf8');
  if (!/<html(?:\s|>)/i.test(html)) errors.push(`Missing <html> root: games/${name}`);
  if (!/<head(?:\s|>)/i.test(html) || !/<body(?:\s|>)/i.test(html)) errors.push(`Missing head/body: games/${name}`);
  if (!/<title(?:\s|>)/i.test(html)) errors.push(`Missing page title: games/${name}`);
  if (!/<script(?:\s|>)/i.test(html)) warnings.push(`No script element found: games/${name}`);
  else scripts++;
  const idMatches = [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map(match => match[1]);
  const seenInFile = new Set();
  for (const id of idMatches) {
    if (seenInFile.has(id)) warnings.push(`Repeated DOM id "${id}" in games/${name}`);
    seenInFile.add(id);
  }
  for (const match of html.matchAll(/(?:src|href)=["']([^"'#]+)["']/gi)) {
    const ref = match[1];
    if (/^(?:https?:|data:|javascript:|mailto:|tel:|\/\/)/i.test(ref)) continue;
    const local = path.resolve(path.dirname(file), ref.split(/[?#]/)[0]);
    if (!fs.existsSync(local)) errors.push(`Broken local reference "${ref}" in games/${name}`);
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
console.log(`GrandUrban QA: ${files.length} game pages inspected; ${scripts} contain scripts; ${warnings.length} warning(s); ${errors.length} error(s).`);
for (const warning of warnings) console.warn('WARN:', warning);
for (const error of errors) console.error('ERROR:', error);
if (errors.length) process.exit(1);
console.log('PASS: game pages, titles, and local references are valid.');
