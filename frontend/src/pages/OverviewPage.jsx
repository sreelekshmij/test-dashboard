import React, { useState } from 'react';
import { AlertCircle, CalendarDays, DollarSign, ShieldAlert, Zap } from 'lucide-react';
import WorkspaceHeader from '../components/WorkspaceHeader';
import FilterBar from '../components/FilterBar';
import MetricCard from '../components/MetricCard';
import RequestChart from '../components/RequestChart';
import InsightCard from '../components/InsightCard';
import ServiceTable from '../components/ServiceTable';
import { useDebouncedValue, useOverview } from '../hooks/useOverview';
import { formatCompact, formatCost, formatNumber, formatRange, formatRate } from '../utils/format';

const initialFilters = { service: '', search: '', from: '', to: '' };

export default function OverviewPage() {
  const [filters, setFilters] = useState(initialFilters);
  const search = useDebouncedValue(filters.search.trim());
  const { catalog, report, loading, error, retry } = useOverview({ ...filters, search });

  function updateFilters(change) {
    setFilters((current) => ({ ...current, ...change }));
  }

  function selectService(service) {
    updateFilters({ service, search: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <>
      <WorkspaceHeader connected={Boolean(report) && !error} loading={loading && !report} />
      <main className="dashboard">
        <div className="page-heading">
          <div>
            <div className="eyebrow"><span /> Operations overview</div>
            <h1>Usage overview</h1>
            <p>Monitor service traffic, reliability and spend at a glance.</p>
          </div>
          <div className="period-card">
            <span className="period-icon"><CalendarDays size={19} /></span>
            <div><span>Reporting period</span><strong>{report ? formatRange(report.daily) : 'Loading dates'}</strong></div>
          </div>
        </div>

        <FilterBar filters={filters} catalog={catalog} onChange={updateFilters}
          onReset={() => setFilters(initialFilters)} />

        {error && (
          <div className="error-banner" role="alert">
            <AlertCircle size={18} />
            <span>{error} {report && 'Showing the last successful results.'}</span>
            <button onClick={retry}>Retry</button>
          </div>
        )}

        {!report ? (
          <div className="loading-panel" role="status">
            {error ? 'Dashboard data is unavailable.' : 'Loading dashboard data…'}
          </div>
        ) : (
          <div className={`report-content ${loading ? 'updating' : ''}`} aria-busy={loading}>
            <section className="metrics-grid" aria-label="Key metrics">
              <MetricCard icon={Zap} tone="teal" label="Total requests"
                value={formatCompact(report.summary.requests)}
                detail={`${formatNumber(report.summary.requests)} requests in this view`} />
              <MetricCard icon={ShieldAlert} tone="amber" label="Error rate"
                value={formatRate(report.summary.errorRate)}
                detail={`${formatNumber(report.summary.errorCount)} failed requests`} />
              <MetricCard icon={DollarSign} tone="violet" label="Reported cost"
                value={formatCost(report.summary.costUsd)}
                detail={report.summary.missingCostRows
                  ? `${report.summary.missingCostRows} missing or invalid cost ${report.summary.missingCostRows === 1 ? 'entry' : 'entries'} excluded`
                  : 'Total spend in this view'} />
            </section>
            <div className="visuals-grid">
              <RequestChart daily={report.daily} />
              <InsightCard insight={report.insight} onSelect={selectService} />
            </div>
            <ServiceTable services={report.services} onSelect={selectService} />
          </div>
        )}
        <footer className="dashboard-footer">
          <span>Service Pulse</span><span>Daily operations reporting · UTC</span>
        </footer>
      </main>
    </>
  );
}
