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

// Keep the last valid record for each service and day. Invalid rows are counted.
function normalizeUsage(rows) {
  const records = new Map();
  const quality = { input: rows.length, rejected: 0, duplicates: 0 };
  for (const row of rows) {
    const service = serviceNames.get(String(row?.service || '').trim().toLowerCase());
    const date = String(row?.date || '').trim();
    const requests = numberValue(row?.requests);
    const errorCount = numberValue(row?.errorCount);
    const averageLatencyMs = numberValue(row?.averageLatencyMs);
    if (!service || !isDateString(date) ||
        !Number.isSafeInteger(requests) || requests < 0 ||
        !Number.isSafeInteger(errorCount) || errorCount < 0 || errorCount > requests ||
        !Number.isFinite(averageLatencyMs) || averageLatencyMs < 0) {
      quality.rejected++;
      continue;
    }
    const key = service + ':' + date;
    if (records.has(key)) quality.duplicates++;
    records.set(key, { service, date, requests, errorCount, averageLatencyMs });
  }
  return { records: [...records.values()], quality };
}

module.exports = { normalizeUsage };
