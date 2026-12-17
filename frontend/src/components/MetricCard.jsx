import React from 'react';

export default function MetricCard({ icon: Icon, tone, label, value, detail }) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span className={`metric-icon ${tone}`}><Icon size={20} strokeWidth={2} /></span>
        <h2>{label}</h2>
      </div>
      <div className="metric-value">{value}</div>
      <p className="metric-detail">{detail}</p>
    </article>
  );
}
