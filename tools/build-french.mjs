// Builds the French pages (fr/...) from the English ones and tools/french.mjs.
// Run after any change to an English page: node tools/build-french.mjs
// It lists every English text that has no French yet; add those to french.mjs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { french } from './french.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['index.html', 'privacy/index.html', 'support/index.html'];
const missing = new Set();

const tr = (text) => {
  const key = text.trim();
  if (!key || !/[A-Za-z]/.test(key)) return text;
  if (french[key] === undefined) { missing.add(key); return text; }
  return text.replace(key, french[key]);
};

for (const page of pages) {
  let html = readFileSync(join(root, page), 'utf8');
  // Leave scripts and styles alone, translate text between tags and readable attributes.
  const parts = html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg class="sprite"[\s\S]*?<\/svg>)/);
  html = parts.map((part, i) => i % 2 ? part : part
    .replace(/>([^<>]+)</g, (_, t) => '>' + tr(t) + '<')
    .replace(/\b(alt|aria-label|content|title)="([^"]*)"/g, (m, a, v) =>
      a === 'content' && !/ /.test(v) ? m : `${a}="${tr(v)}"`)).join('');
  // fr/ mirrors the English folders: links to pages stay as they are (they reach the French pages),
  // files (styles, scripts, images) are one folder up.
  html = html.replace(/\b(href|src)="(?!#|mailto:|https?:|\/)([^"]+)"/g, (m, a, p) =>
    /(\.html|\/)(#.*)?$/.test(p) ? m : `${a}="../${p}"`);
  html = html.replace('<html lang="en">', '<html lang="fr">');
  html = html.replace(/(<link rel="canonical" href="https:\/\/mehdihrairi\.com\/nogrid\/)/, '$1fr/');
  // The language link points back to the English page.
  html = html.replace(/<a class="lang-switch" href="[^"]*"[^>]*>[^<]*<\/a>/,
    `<a class="lang-switch" href="/nogrid/${page.replace('index.html', '')}" hreflang="en" lang="en">EN</a>`);
  const out = join(root, 'fr', page);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}

if (missing.size) {
  console.log('No French yet for:');
  for (const m of missing) console.log('  ' + JSON.stringify(m));
  process.exitCode = 1;
} else console.log('French pages built: fr/');
