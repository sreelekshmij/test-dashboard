const number = new Intl.NumberFormat('en-US');
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const fullDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const formatNumber = (n) => n == null ? '—' : number.format(n);
export const formatCompact = (n) => n == null ? '—' : compact.format(n);
export const formatRate = (n) => n == null ? '—' : n.toFixed(2) + '%';
export const formatLatency = (n) => n == null ? '—' : number.format(n) + ' ms';
export const formatDate = (date, full = false) =>
  (full ? fullDate : shortDate).format(new Date(date + 'T00:00:00Z'));

export function formatRange(daily = []) {
  if (!daily.length) return 'No dates available';
  const first = daily[0].date;
  const last = daily[daily.length - 1].date;
  if (first === last) return formatDate(first, true);
  return formatDate(first, first.slice(0, 4) !== last.slice(0, 4)) + ' – ' + formatDate(last, true);
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const formatCost = (n) => n == null ? '—' : currency.format(n);
