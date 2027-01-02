/* Declarative rule registry and severity scoring. Pure, no I/O. */
export const TOOL = "sql-guard";
export const VERSION = "1.0.0";
export const SEVERITY_WEIGHT = { high: 25, warn: 10, info: 2 };
export const RULES = [
  {
    "id": "SELECT_STAR",
    "level": "warn",
    "message": "SELECT * couples code to column order",
    "fix": "Review line 1 and align it with the documented SELECT_STAR rule."
  },
  {
    "id": "UNSCOPED_DELETE",
    "level": "high",
    "message": "DELETE without WHERE clause",
    "fix": "Review line 2 and align it with the documented UNSCOPED_DELETE rule."
  },
  {
    "id": "UNSCOPED_UPDATE",
    "level": "high",
    "message": "UPDATE without WHERE clause",
    "fix": "Review line 3 and align it with the documented UNSCOPED_UPDATE rule."
  },
  {
    "id": "DESTRUCTIVE_DDL",
    "level": "high",
    "message": "Destructive DDL statement",
    "fix": "Review line 4 and align it with the documented DESTRUCTIVE_DDL rule."
  }
];

export function scoreReport(report){
  const items = Array.isArray(report && report.items) ? report.items : [];
  const counts = { high: 0, warn: 0, info: 0 };
  let penalty = 0;
  items.forEach(function(f){
    const level = Object.prototype.hasOwnProperty.call(SEVERITY_WEIGHT, f.level) ? f.level : 'info';
    counts[level] += 1;
    penalty += SEVERITY_WEIGHT[level];
  });
  const score = Math.max(0, Math.min(100, 100 - penalty));
  const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 40 ? 'D' : 'E';
  return { score: score, grade: grade, counts: counts };
}

export function rulesFromFindings(report){
  const byId = {}; RULES.forEach(function(r){ byId[r.id] = r; });
  const used = {};
  (report && report.items || []).forEach(function(f){ used[f.id || 'RULE'] = true; });
  return Object.keys(used).map(function(id){ return byId[id] || { id: id, level: 'info', message: id, fix: 'Inspect the documented input contract.' }; });
}
