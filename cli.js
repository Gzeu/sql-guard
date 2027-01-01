#!/usr/bin/env node
import fs from 'node:fs';
import { analyze, formatText, formatJson } from './src/core.js';
const args = process.argv.slice(2);
const strict = args.includes('--strict'), asJson = args.includes('--json');
if (args.includes('--help') || args.includes('-h')) { console.log('node cli.js <path|-> [--json] [--strict] [--max-lines N]'); process.exit(0); }
const path = args.find(a => !a.startsWith('-')) || '-';
try {
  const raw = path === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(path, 'utf8');
  if (raw === undefined || raw === null) throw new Error('Input is empty');
  const r = analyze(raw);
  console.log(asJson ? formatJson(r) : formatText(r));
  if (strict && (r.items || []).some(f => f.level === 'high')) process.exit(1);
} catch (e) {
  console.error(`Error: ${e.message}`);
  process.exit(1);
}
