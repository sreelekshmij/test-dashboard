const services = require('../config/services');
const { isDateString } = require('../utils/dates');

const serviceNames = new Map(services.flatMap(({ id, name }) => [
  [id.toLowerCase(), id], [name.toLowerCase(), id]
]));

function numberValue(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value.trim());
  return NaN;
}

function optionalMetric(value) {
  const number = numberValue(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

// Preserve the first valid row per service, date and region. Flag conflicting repeats.
function normalizeUsage(rows) {
  const records = new Map();
  const quality = { input: rows.length, rejected: 0, duplicates: 0, conflicts: 0, missingP95: 0, invalidCost: 0 };
  for (const row of rows) {
    const service = serviceNames.get(String(row?.service || '').trim().toLowerCase());
    const date = String(row?.date || '').trim();
    const region = String(row?.region || '').trim().toLowerCase();
    const requests = numberValue(row?.requests);
    const errorCount = numberValue(row?.errors);
    const p95Ms = optionalMetric(row?.p95_ms);
    const costUsd = optionalMetric(row?.cost_usd);
    if (!service || !isDateString(date) || !region ||
        !Number.isSafeInteger(requests) || requests < 0 ||
        !Number.isSafeInteger(errorCount) || errorCount < 0 || errorCount > requests) {
      quality.rejected++;
      continue;
    }
    const record = { service, date, region, requests, errorCount, p95Ms, costUsd };
    const key = [service, date, region].join('|');
    if (records.has(key)) {
      quality.duplicates++;
      if (JSON.stringify(records.get(key)) !== JSON.stringify(record)) quality.conflicts++;
      continue;
    }
    records.set(key, record);
  }
  const result = [...records.values()];
  quality.missingP95 = result.filter((row) => row.p95Ms === null).length;
  quality.invalidCost = result.filter((row) => row.costUsd === null).length;
  return { records: result, quality };
}

module.exports = { normalizeUsage };
