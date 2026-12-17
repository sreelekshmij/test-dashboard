import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatRange, formatRate, formatLatency } from '../src/utils/format.js';
import { dateRangeSchema } from '../src/validations/dateRange.js';

test('formats missing metrics and UTC date ranges', () => {
  assert.equal(formatRate(null), '—');
  assert.equal(formatRate(1.2), '1.20%');
  assert.equal(formatLatency(125), '125 ms');
  assert.equal(formatRange([{ date: '2026-12-01' }, { date: '2026-12-16' }]), 'Dec 1 – Dec 16, 2026');
  assert.equal(formatRange([]), 'No dates available');
});

test('validates date order and invalid calendar dates', async () => {
  assert.equal(await dateRangeSchema.isValid({ from: '2026-12-01', to: '2026-12-16' }), true);
  assert.equal(await dateRangeSchema.isValid({ from: '2026-12-16', to: '2026-12-01' }), false);
  assert.equal(await dateRangeSchema.isValid({ from: '2026-02-30', to: '' }), false);
});
