import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, formatText, formatJson } from '../src/core.js';

const EXAMPLE = "SELECT * FROM users;\nDELETE FROM sessions;\nUPDATE accounts SET active = 0;\nDROP TABLE legacy_logs;\n";
test('analyzes the bundled example', () => {
  const r = analyze(EXAMPLE);
  assert.ok(r && typeof r.summary === 'string');
  assert.ok(Array.isArray(r.items));
  const check = function(r, assert) {
      assert.equal(r.metrics.statements, 4);
      assert.ok(r.items.some(x => x.id === "DESTRUCTIVE_DDL"));
      assert.ok(r.items.some(x => x.id === "UNSCOPED_DELETE"));
    };
  check(r, assert);
});
test('formats text and JSON reports', () => {
  const r = analyze(EXAMPLE);
  assert.match(formatText(r), /SQL Guard/);
  assert.equal(JSON.parse(formatJson(r)).items.length, r.items.length);
});
test('handles empty input without throwing', () => {
  const r = analyze('');
  assert.ok(Array.isArray(r.items));
});
