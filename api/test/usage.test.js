const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizeUsage } = require('../src/services/normalize.service');
const { summarize, buildReport, findInsight } = require('../src/services/usage.service');
const { validateUsageQuery } = require('../src/validations/usage.validation');
const { createSampleRows } = require('../src/data/sample');
const catalog = require('../src/config/services');

test('normalization trims names, converts numbers, rejects invalid rows and keeps the last valid duplicate', () => {
  const base = { service: ' API Gateway ', date: '2026-12-01', requests: '100', errorCount: '2', averageLatencyMs: '50' };
  const result = normalizeUsage([
    base,
    { ...base, service: 'gateway', requests: 120 },
    { ...base, date: '2026-02-30' },
    { ...base, errorCount: 101 },
    { ...base, requests: '' }
  ]);
  assert.deepEqual(result.quality, { input: 5, rejected: 3, duplicates: 1 });
  assert.deepEqual(result.records, [
    { service: 'gateway', date: '2026-12-01', requests: 120, errorCount: 2, averageLatencyMs: 50 }
  ]);
});

test('summary weights latency by requests and leaves rates undefined for zero requests', () => {
  assert.deepEqual(summarize([
    { requests: 100, errorCount: 2, averageLatencyMs: 10 },
    { requests: 300, errorCount: 2, averageLatencyMs: 30 }
  ]), { requests: 400, errorCount: 4, errorRate: 1, averageLatencyMs: 25 });
  assert.equal(summarize([]).errorRate, null);
});

test('sample contains eight services and flags the worsening payments service', () => {
  const { records, quality } = normalizeUsage(createSampleRows('2026-12-17'));
  assert.equal(records.length, 239);
  assert.equal(quality.rejected, 2);
  assert.equal(quality.duplicates, 1);
  const report = buildReport(records, catalog);
  assert.equal(report.daily.length, 30);
  assert.equal(report.services.length, 8);
  assert.equal(report.insight.service, 'payments');
  assert.equal(findInsight(records.filter((row) => row.date >= '2026-12-12')), null);
});

test('query validation handles dates, service IDs and malformed parameters', () => {
  assert.equal(validateUsageQuery({ service: ' PAYMENTS ' }).service, 'payments');
  assert.throws(() => validateUsageQuery({ service: 'unknown' }), { status: 400 });
  assert.throws(() => validateUsageQuery({ from: '2026-02-30' }), { status: 400 });
  assert.throws(() => validateUsageQuery({ from: '2026-12-10', to: '2026-12-01' }), { status: 400 });
  assert.throws(() => validateUsageQuery({ service: ['auth', 'gateway'] }), { status: 400 });
});
