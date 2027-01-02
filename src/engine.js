/* Deterministic ingest -> normalize -> analyze -> score pipeline. Pure ESM. */
import { TOOL, VERSION, scoreReport, rulesFromFindings } from './rules.js';

export const analyze = function(raw) {
      const stmts = String(raw || "").split(/;\s*/).map(s => s.trim()).filter(Boolean);
      const items = [], counts = {};
      stmts.forEach((s, i) => {
        const line = String(raw || "").slice(0, String(raw || "").indexOf(s)).split("\n").length;
        const u = s.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/--[^\n]*/g, " ").replace(/\s+/g, " ").toUpperCase().trim();
        const add = (id, level, message) => { counts[id] = (counts[id] || 0) + 1; items.push({id, level, where:"line " + line, message}); };
        if (/^DROP\s+TABLE|^TRUNCATE\b/.test(u)) add("DESTRUCTIVE_DDL", "high", "Destructive DDL statement");
        if (/^DELETE\s+FROM\b/.test(u) && !/\bWHERE\b/.test(u)) add("UNSCOPED_DELETE", "high", "DELETE without WHERE clause");
        if (/^UPDATE\b/.test(u) && !/\bWHERE\b/.test(u)) add("UNSCOPED_UPDATE", "high", "UPDATE without WHERE clause");
        if (/\bSELECT\s+\*/.test(u)) add("SELECT_STAR", "warn", "SELECT * couples code to column order");
        if (/^ALTER\s+TABLE\b/.test(u) && /\bADD\s+COLUMN\b/.test(u) && !/\bIF\s+NOT\s+EXISTS\b/.test(u)) add("NON_IDEMPOTENT_DDL", "info", "ADD COLUMN is not guarded by IF NOT EXISTS");
      });
      return {
        tool: "sql-guard",
        summary: "Scanned " + stmts.length + " statements and found " + items.length + " findings.",
        metrics: {statements:stmts.length, findings:items.length, rules:counts},
        items
      };
    };

export function normalizeInput(raw, opts){
  let text = String(raw == null ? '' : raw).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const maxLines = Math.max(1, Number(opts && opts.maxLines) || 100000);
  const lines = text.split('\n');
  const truncated = lines.length > maxLines;
  return { text: truncated ? lines.slice(0, maxLines).join('\n') : text, truncated: truncated };
}

export function checksum(text){
  let h = 2166136261;
  const s = String(text || '');
  for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function ingest(raw, opts){
  const norm = normalizeInput(raw, opts);
  const bytes = new TextEncoder().encode(norm.text).length;
  return { text: norm.text, bytes: bytes, lines: norm.text ? norm.text.split('\n').length : 0, checksum: checksum(norm.text), truncated: norm.truncated };
}

export function analyzeDocument(raw, opts){
  const input = ingest(raw, opts);
  const parsed = analyze(input.text, opts) || { summary: '', metrics: {}, items: [] };
  const sc = scoreReport(parsed);
  const items = Array.isArray(parsed.items) ? parsed.items : [];
  return {
    tool: TOOL,
    version: VERSION,
    summary: parsed.summary || '',
    metrics: Object.assign({}, parsed.metrics || {}, {
      bytes: input.bytes, lines: input.lines, checksum: input.checksum,
      findings: items.length, score: sc.score, grade: sc.grade,
      high: sc.counts.high, warn: sc.counts.warn, info: sc.counts.info
    }),
    score: sc.score,
    grade: sc.grade,
    counts: sc.counts,
    items: items,
    rules: rulesFromFindings(parsed)
  };
}
