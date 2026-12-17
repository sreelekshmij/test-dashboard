import React, { useState } from 'react';
import {
  Activity, ArrowDown, ArrowUp, ArrowUpDown, Bell, CreditCard, Image, Wallet,
  Database, FileBarChart, KeyRound, Search, Waypoints
} from 'lucide-react';
import { formatCost, formatLatency, formatNumber, formatRate } from '../utils/format';

const icons = {
  'web-gateway': Waypoints, 'auth-api': KeyRound, 'payments-api': CreditCard,
  search: Search, notifications: Bell, reports: FileBarChart, 'media-resize': Image, ledger: Wallet
};

const columns = [
  { key: 'requests', label: 'Requests' },
  { key: 'errorRate', label: 'Error rate' },
  { key: 'weightedP95Ms', label: 'Weighted p95' },
  { key: 'costUsd', label: 'Reported cost' }
];

function rateBand(rate) {
  if (rate == null) return 'unknown';
  if (rate >= 2) return 'high';
  if (rate >= 1) return 'watch';
  return 'low';
}

export default function ServiceTable({ services, onSelect }) {
  const [sort, setSort] = useState({ key: 'requests', direction: 'descending' });
  const maxRequests = Math.max(1, ...services.map((s) => s.requests));
  const sorted = [...services].sort((a, b) => {
    if (a[sort.key] == null) return b[sort.key] == null ? 0 : 1;
    if (b[sort.key] == null) return -1;
    return (a[sort.key] - b[sort.key]) * (sort.direction === 'ascending' ? 1 : -1);
  });

  function changeSort(key) {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'descending' ? 'ascending' : 'descending'
    }));
  }

  return (
    <section className="table-card">
      <div className="section-heading table-heading">
        <div><h2>Service breakdown</h2><p>Compare usage and reliability by service</p></div>
        <span className="count-badge"><Activity size={14} /> {services.length} {services.length === 1 ? 'service' : 'services'}</span>
      </div>
      {sorted.length ? (
        <div className="table-scroll">
          <table>
            <thead><tr>
              <th scope="col">Service</th>
              {columns.map(({ key, label }) => {
                const Icon = sort.key !== key ? ArrowUpDown : sort.direction === 'ascending' ? ArrowUp : ArrowDown;
                return <th key={key} scope="col" aria-sort={sort.key === key ? sort.direction : 'none'}>
                  <button className="sort-button" onClick={() => changeSort(key)}>{label} <Icon size={13} /></button>
                </th>;
              })}
            </tr></thead>
            <tbody>
              {sorted.map((service) => {
                const Icon = icons[service.id] || Activity;
                const band = rateBand(service.errorRate);
                return (
                  <tr key={service.id}>
                    <td><button className="service-link" onClick={() => onSelect(service.id)}>
                      <span className={`service-icon service-${service.id}`}><Icon size={18} /></span>
                      <span>{service.name}</span>
                    </button></td>
                    <td><div className="volume-cell">
                      <span>{formatNumber(service.requests)}</span>
                      <span className="volume-track" aria-hidden="true"><span style={{ width: service.requests / maxRequests * 100 + '%' }} /></span>
                    </div></td>
                    <td><span className={`rate-badge ${band}`} title="Error rate bands: low below 1%, watch 1–2%, high 2% or more">
                      <i />{formatRate(service.errorRate)}
                    </span></td>
                    <td className="latency-cell">{formatLatency(service.weightedP95Ms)}</td>
                    <td className="latency-cell">{formatCost(service.costUsd)}{service.missingCostRows > 0 ? ' *' : ''}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <div className="table-empty">No services match your filters.</div>}
      {sorted.length > 0 && <p className="table-note">Weighted p95 is the request-weighted average of reported daily regional p95 values. * Cost excludes missing or invalid entries.</p>}
    </section>
  );
}
