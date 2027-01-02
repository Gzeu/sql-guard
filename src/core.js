/* Public facade — one import for CLI, tests and browser workbench. */
import { TOOL, VERSION, RULES, SEVERITY_WEIGHT, scoreReport, rulesFromFindings } from './rules.js';
import { analyze, normalizeInput, checksum, ingest, analyzeDocument } from './engine.js';
import { formatText, formatJson, formatMarkdown, formatSarif, compareReports } from './report.js';

export { TOOL, VERSION, RULES, SEVERITY_WEIGHT, scoreReport, rulesFromFindings };
export { analyze, normalizeInput, checksum, ingest, analyzeDocument };
export { formatText, formatJson, formatMarkdown, formatSarif, compareReports };

/**
 * Orchestrates the full analysis pipeline with explicit input validation.
 * @param {string|Buffer} raw - Input source to be analyzed.
 * @param {Object} opts - Configuration options.
 * @returns {Object} Deterministic analysis report.
 * @throws {Error} If input exceeds defined limits or is malformed.
 */
export function runPipeline(raw, opts = {}) {
  const MAX_INPUT_SIZE = 10 * 1024 * 1024; // 10MB limit for deterministic performance

  if (!raw) {
    throw new Error('Input source is required');
  }

  const size = Buffer.byteLength(typeof raw === 'string' ? raw : raw.toString());
  if (size > MAX_INPUT_SIZE) {
    throw new Error(`Input size ${size} bytes exceeds maximum limit of ${MAX_INPUT_SIZE} bytes`);
  }

  return analyzeDocument(raw, opts);
}
