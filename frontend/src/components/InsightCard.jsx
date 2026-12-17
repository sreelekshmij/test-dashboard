import React from 'react';
import { ArrowRight, Lightbulb, TrendingUp } from 'lucide-react';
import { formatRate } from '../utils/format';

export default function InsightCard({ insight, onSelect }) {
  return (
    <section className={`insight-card ${insight ? 'attention' : 'quiet'}`}>
      <div className="insight-label">
        <span className="insight-icon"><Lightbulb size={18} /></span>
        Reliability insight
      </div>
      {insight ? (
        <>
          <h2>{insight.name} error rate is rising</h2>
          <p className="insight-description">The latest 7 days are higher than the previous 7 days.</p>
          <div className="insight-change"><TrendingUp size={16} /> +{insight.increase.toFixed(2)} pp</div>
          <div className="insight-comparison">
            <div><span>Previous 7 days</span><strong>{formatRate(insight.previousRate)}</strong></div>
            <div><span>Latest 7 days</span><strong>{formatRate(insight.currentRate)}</strong></div>
          </div>
          <button className="insight-link" onClick={() => onSelect(insight.service)}>
            View service <ArrowRight size={16} />
          </button>
        </>
      ) : (
        <>
          <h2>No rising-rate signal</h2>
          <p className="insight-description">No service meets the increase threshold in two complete 7-day windows for this view.</p>
        </>
      )}
    </section>
  );
}
