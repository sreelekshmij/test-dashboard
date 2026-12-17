const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizeUsage } = require('../src/services/normalize.service');
const { summarize, buildReport } = require('../src/services/usage.service');
const { validateUsageQuery } = require('../src/validations/usage.validation');
const catalog = require('../src/config/services');
const source = require('../src/data/service-usage.json');

test('normalization preserves first duplicate and flags conflicts and invalid metrics', () => {
  const base = { service: ' Payments-API ', date: '2026-10-01', region: 'us-east-1', requests: '100', errors: '2', p95_ms: 50, cost_usd: -1 };
  const { records, quality } = normalizeUsage([
    base, { ...base, requests: 120 }, { ...base, date: '2026-02-30' }, { ...base, errors: 101 }
  ]);
  assert.deepEqual(quality, { input: 4, rejected: 2, duplicates: 1, conflicts: 1, missingP95: 0, invalidCost: 1 });
  assert.deepEqual(records[0], { service: 'payments-api', date: '2026-10-01', region: 'us-east-1', requests: 100, errorCount: 2, p95Ms: 50, costUsd: null });
});

test('summary excludes missing metrics and weights reported p95 by requests', () => {
  assert.deepEqual(summarize([
    { requests: 100, errorCount: 2, p95Ms: 10, costUsd: 2 },
    { requests: 300, errorCount: 2, p95Ms: 30, costUsd: null }
  ]), { requests: 400, errorCount: 4, errorRate: 1, weightedP95Ms: 25, costUsd: 2, missingCostRows: 1 });
  assert.equal(summarize([]).errorRate, null);
});

test('supplied data covers eight services and thirty days after normalization', () => {
  const { records, quality } = normalizeUsage(source);
  assert.equal(records.length, 239);
  assert.equal(quality.duplicates, 2);
  assert.equal(quality.conflicts, 1);
  assert.equal(quality.missingP95, 2);
  assert.equal(quality.invalidCost, 1);
  const report = buildReport(records, catalog);
  assert.equal(report.daily.length, 30);
  assert.equal(report.services.length, 8);
});

test('query validation handles dates, service IDs and malformed parameters', () => {
  assert.equal(validateUsageQuery({ service: ' PAYMENTS-API ' }).service, 'payments-api');
  assert.throws(() => validateUsageQuery({ service: 'unknown' }), { status: 400 });
  assert.throws(() => validateUsageQuery({ from: '2026-02-30' }), { status: 400 });
  assert.throws(() => validateUsageQuery({ from: '2026-12-10', to: '2026-12-01' }), { status: 400 });
  assert.throws(() => validateUsageQuery({ service: ['auth', 'gateway'] }), { status: 400 });
});

test('insight compares complete seven-day windows and ignores incomplete coverage', () => {
  const { findInsight } = require('../src/services/usage.service');
  const rows = Array.from({ length: 14 }, (_, i) => ({
    service: 'payments-api',
    date: '2026-10-' + String(i + 1).padStart(2, '0'),
    requests: 1000, errorCount: i < 7 ? 5 : 25, p95Ms: null, costUsd: null
  }));
  assert.equal(findInsight(rows).increase, 2);
  assert.equal(findInsight(rows.slice(1)), null);
});
