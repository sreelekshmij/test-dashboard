const services = require('../config/services');
const { shiftDate } = require('../utils/dates');

// Generate synthetic daily records for the 30 completed UTC days.
function createSampleRows(today = new Date().toISOString().slice(0, 10)) {
  const rows = [];
  for (let day = 0; day < 30; day++) {
    const date = shiftDate(today, day - 30);
    services.forEach(({ id }, index) => {
      if (index === 6 && day === 9) return; // Missing day stays missing.
      const requests = 3500 + index * 870 + ((day * 137 + index * 71) % 900);
      const rate = 0.004 + index * 0.001 + (index === 2 && day >= 23 ? 0.025 : 0);
      rows.push({
        service: id,
        date,
        requests,
        errorCount: Math.round(requests * rate),
        averageLatencyMs: 75 + index * 24 + (day * 11 % 31)
      });
    });
  }
  // Examples of inconsistent source data handled by normalization.
  rows[0] = { ...rows[0], service: '  API Gateway  ', requests: String(rows[0].requests) };
  rows.push({ ...rows[1] });
  rows.push({ ...rows[2], date: '2026-02-30' });
  rows.push({ ...rows[3], requests: -1 });
  return rows;
}

module.exports = { createSampleRows };
