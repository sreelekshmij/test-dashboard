const catalog = require('../config/services');
const { validateUsageQuery } = require('../validations/usage.validation');
const { getUsage } = require('../services/usage.service');

function listServices(req, res) {
  res.json({ data: catalog });
}

async function listUsage(req, res) {
  const filters = validateUsageQuery(req.query);
  const report = await getUsage(filters);
  res.json({ data: report });
}

module.exports = { listServices, listUsage };
