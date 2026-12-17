import React, { useEffect, useRef, useState } from 'react';
import { formatCompact, formatDate, formatNumber } from '../utils/format';

function niceStep(value) {
  const power = 10 ** Math.floor(Math.log10(Math.max(value, 1)));
  return [1, 2, 2.5, 5, 10].find((n) => n * power >= value) * power;
}

export default function RequestChart({ daily }) {
  const container = useRef(null);
  const [width, setWidth] = useState(700);
  const [active, setActive] = useState(null);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(250, entry.contentRect.width)));
    if (container.current) observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => setActive(null), [daily]);

  const height = 218;
  const left = 44, right = 14, top = 12, bottom = 32;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const step = niceStep(Math.max(1, ...daily.map((d) => d.requests)) / 4);
  const max = step * 4;
  const points = daily.map((d, i) => ({
    x: left + (daily.length === 1 ? plotWidth / 2 : i * plotWidth / (daily.length - 1)),
    y: top + plotHeight - d.requests / max * plotHeight
  }));
  const line = points.map((p, i) => {
    if (!i) return `M ${p.x} ${p.y}`;
    const previous = points[i - 1];
    const middle = (previous.x + p.x) / 2;
    return `C ${middle} ${previous.y}, ${middle} ${p.y}, ${p.x} ${p.y}`;
  }).join(' ');
  const base = top + plotHeight;
  const area = points.length ? `${line} L ${points.at(-1).x} ${base} L ${points[0].x} ${base} Z` : '';
  const tickEvery = Math.max(1, Math.ceil((daily.length - 1) / (width < 450 ? 3 : 5)));
  const selected = active === null ? null : points[active];

  function move(event) {
    if (!points.length) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width * width;
    const index = points.length === 1 ? 0 : Math.round((x - left) / plotWidth * (points.length - 1));
    setActive(Math.max(0, Math.min(points.length - 1, index)));
  }

  return (
    <section className="chart-card">
      <div className="section-heading">
        <div><h2>Request volume</h2><p>Daily traffic across the selected services</p></div>
        <span className="chart-legend"><span /> Requests</span>
      </div>
      <div className="chart-wrap" ref={container}>
        {daily.length ? (
          <>
            <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height}
              role="img" aria-label="Daily request volume chart"
              onPointerMove={move} onPointerLeave={() => setActive(null)}>
              <defs>
                <linearGradient id="traffic-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#28a58c" stopOpacity=".28" />
                  <stop offset="100%" stopColor="#28a58c" stopOpacity=".025" />
                </linearGradient>
              </defs>
              {Array.from({ length: 5 }, (_, i) => {
                const y = top + i * plotHeight / 4;
                return <g key={i}>
                  <line x1={left} y1={y} x2={width - right} y2={y} stroke="#e5ebea" strokeDasharray={i === 4 ? undefined : '4 4'} />
                  <text x={left - 9} y={y + 4} textAnchor="end" className="axis-text">{formatCompact(max - i * step)}</text>
                </g>;
              })}
              <path d={area} fill="url(#traffic-fill)" />
              <path d={line} fill="none" stroke="#16856f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              {points.length === 1 && <circle cx={points[0].x} cy={points[0].y} r="4" fill="#16856f" />}
              {daily.map((d, i) => (i % tickEvery === 0 || i === daily.length - 1) &&
                (i === daily.length - 1 && i % tickEvery !== 0 && i % tickEvery < tickEvery / 2 ? null :
                  <text key={d.date} x={points[i].x} y={height - 8} className="axis-text"
                    textAnchor={i === 0 ? 'start' : i === daily.length - 1 ? 'end' : 'middle'}>{formatDate(d.date)}</text>))}
              {selected && <>
                <line x1={selected.x} x2={selected.x} y1={top} y2={base} stroke="#16856f" strokeDasharray="3 4" />
                <circle cx={selected.x} cy={selected.y} r="5" fill="#16856f" stroke="white" strokeWidth="2" />
              </>}
            </svg>
            {selected && daily[active] && <div className="chart-tooltip"
              style={{ left: Math.max(4, Math.min(width - 145, selected.x - 70)) }}>
              <span>{formatDate(daily[active].date, true)}</span>
              <strong>{formatNumber(daily[active].requests)} requests</strong>
            </div>}
          </>
        ) : <div className="chart-empty">No daily traffic for this selection.</div>}
      </div>
    </section>
  );
}
