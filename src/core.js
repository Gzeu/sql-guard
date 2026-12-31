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
export function formatText(r){
  const lines = ["=== SQL Guard ===", r.summary || "", ""];
  if (r.metrics) lines.push("Metrics: " + Object.entries(r.metrics).filter(([,v]) => typeof v !== "object").map(([k,v]) => k + "=" + v).join(", "));
  const items = Array.isArray(r.items) ? r.items : [];
  lines.push("", "Findings (" + items.length + "):");
  items.forEach((f, i) => lines.push((i + 1) + "). [" + (f.level || "info") + "] " + (f.where || "-") + " " + (f.id || "") + ": " + (f.message || "")));
  return lines.join("\n");
}
export function formatJson(r){ return JSON.stringify(r, null, 2); }
