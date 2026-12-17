const Usage = require('../models/usage.model');
const mongoose = require('mongoose');
const ApiError = require('../utils/apiError');
const catalog = require('../config/services');
const { shiftDate } = require('../utils/dates');

const round = (value) => Math.round(value * 100) / 100;

function summarize(rows) {
  const totals = rows.reduce((acc, row) => {
    acc.requests += row.requests;
    acc.errorCount += row.errorCount;
    if (row.p95Ms != null) {
      acc.p95Total += row.p95Ms * row.requests;
      acc.p95Requests += row.requests;
    }
    if (row.costUsd != null) {
      acc.cost += row.costUsd;
      acc.costRows++;
    }
    return acc;
  }, { requests: 0, errorCount: 0, p95Total: 0, p95Requests: 0, cost: 0, costRows: 0 });
  return {
    requests: totals.requests,
    errorCount: totals.errorCount,
    errorRate: totals.requests ? round(totals.errorCount / totals.requests * 100) : null,
    weightedP95Ms: totals.p95Requests ? round(totals.p95Total / totals.p95Requests) : null,
    costUsd: totals.costRows ? round(totals.cost) : null,
    missingCostRows: rows.length - totals.costRows
  };
}

function findInsight(rows) {
  if (!rows.length) return null;
  const latest = rows.reduce((date, row) => row.date > date ? row.date : date, '');
  const recentStart = shiftDate(latest, -6);
  const previousStart = shiftDate(latest, -13);
  let worst = null;
  for (const service of catalog) {
    const recent = rows.filter((r) => r.service === service.id && r.date >= recentStart);
    const previous = rows.filter((r) => r.service === service.id && r.date >= previousStart && r.date < recentStart);
    // Require complete daily coverage in both windows before comparing rates.
    if (new Set(recent.map((r) => r.date)).size !== 7 || new Set(previous.map((r) => r.date)).size !== 7) continue;
    const currentRate = summarize(recent).errorRate;
    const previousRate = summarize(previous).errorRate;
    if (currentRate === null || previousRate === null) continue;
    const increase = round(currentRate - previousRate);
    if (increase >= 0.5 && (!worst || increase > worst.increase)) {
      worst = { service: service.id, name: service.name, increase, previousRate, currentRate };
    }
  }
  return worst;
}

function buildReport(rows, selectedServices) {
  const byDate = new Map();
  for (const row of rows) {
    if (!byDate.has(row.date)) byDate.set(row.date, []);
    byDate.get(row.date).push(row);
  }
  const daily = [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, entries]) => ({ date, ...summarize(entries) }));
  const services = selectedServices.map((service) => ({
    ...service,
    ...summarize(rows.filter((row) => row.service === service.id))
  }));
  return { summary: summarize(rows), daily, services, insight: findInsight(rows) };
}

async function getUsage(filters) {
  if (mongoose.connection.readyState !== 1) throw new ApiError(503, 'Database unavailable.');
  const { service, from, to, search } = filters;
  const selectedServices = catalog.filter((item) =>
    (!service || item.id === service) &&
    (!search || (item.name + ' ' + item.id).toLowerCase().includes(search))
  );
  const query = { service: { $in: selectedServices.map((item) => item.id) } };
  if (from || to) {
    query.date = {};
    if (from) query.date.$gte = from;
    if (to) query.date.$lte = to;
  }
  const rows = await Usage.find(query)
    .select('service date region requests errorCount p95Ms costUsd -_id')
    .sort({ date: 1, service: 1 }).lean();
  return buildReport(rows, selectedServices);
}

module.exports = { summarize, findInsight, buildReport, getUsage };
