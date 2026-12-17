const services = require('../config/services');
const { isDateString } = require('../utils/dates');
const ApiError = require('../utils/apiError');

function validateUsageQuery(query) {
  const { service, from, to, search } = query;
  for (const value of [service, from, to, search]) {
    if (value !== undefined && typeof value !== 'string') {
      throw new ApiError(400, 'Query parameters must be strings.');
    }
  }
  const serviceId = service?.trim().toLowerCase();
  if (serviceId && !services.some(({ id }) => id === serviceId)) {
    throw new ApiError(400, 'Unknown service.');
  }
  if ((from && !isDateString(from)) || (to && !isDateString(to))) {
    throw new ApiError(400, 'Dates must be valid YYYY-MM-DD values.');
  }
  if (from && to && from > to) throw new ApiError(400, 'from must be on or before to.');
  if (search && search.length > 100) throw new ApiError(400, 'Search must be 100 characters or fewer.');
  return { service: serviceId || undefined, from: from || undefined, to: to || undefined, search: search?.trim().toLowerCase() || undefined };
}

module.exports = { validateUsageQuery };
