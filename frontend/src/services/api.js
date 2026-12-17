import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { Accept: 'application/json' }
});

export function fetchServices(signal) {
  return api.get('/services', { signal }).then(({ data }) => data.data);
}

export function fetchUsage(filters, signal) {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => Boolean(value))
  );
  return api.get('/usage', { params, signal }).then(({ data }) => data.data);
}

export function getErrorMessage(error) {
  return error.response?.data?.error?.message ||
    (error.code === 'ECONNABORTED' ? 'The request timed out.' : 'Unable to reach the API.');
}
