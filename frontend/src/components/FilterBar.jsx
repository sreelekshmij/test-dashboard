import React, { useState } from 'react';
import { CalendarDays, ChevronDown, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import { dateRangeSchema } from '../validations/dateRange';

export default function FilterBar({ filters, catalog, onChange, onReset }) {
  const [dateOpen, setDateOpen] = useState(false);
  const [draft, setDraft] = useState({ from: '', to: '' });
  const [errors, setErrors] = useState({});
  const active = Boolean(filters.service || filters.search || filters.from || filters.to);

  function toggleDates() {
    if (!dateOpen) {
      setDraft({ from: filters.from, to: filters.to });
      setErrors({});
    }
    setDateOpen(!dateOpen);
  }

  async function applyDates(event) {
    event.preventDefault();
    try {
      await dateRangeSchema.validate(draft, { abortEarly: false });
      onChange({ from: draft.from, to: draft.to });
      setErrors({});
      setDateOpen(false);
      toast.success('Date range applied');
    } catch (error) {
      const fields = {};
      for (const issue of error.inner || [error]) {
        if (issue.path && !fields[issue.path]) fields[issue.path] = issue.message;
      }
      setErrors(fields);
    }
  }

  function reset() {
    onReset();
    setDateOpen(false);
    setErrors({});
  }

  return (
    <section className="filter-panel" aria-label="Dashboard filters">
      <div className="filter-row">
        <div className="filter-heading"><SlidersHorizontal size={18} /> <span>Filters</span></div>
        <div className="field service-field">
          <label htmlFor="service">Service</label>
          <div className="select-wrap">
            <select id="service" value={filters.service} onChange={(e) => onChange({ service: e.target.value })}>
              <option value="">All services</option>
              {catalog.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>
        </div>
        <div className="field search-field">
          <label htmlFor="search">Search</label>
          <div className="input-wrap">
            <Search size={16} aria-hidden="true" />
            <input id="search" type="search" placeholder="Find a service..." maxLength={100}
              value={filters.search} onChange={(e) => onChange({ search: e.target.value })} />
          </div>
        </div>
        <div className="field date-field">
          <span className="field-label">Date range</span>
          <button type="button" className={`control-button ${dateOpen ? 'selected' : ''}`}
            onClick={toggleDates} aria-expanded={dateOpen} aria-controls="date-range-form">
            <CalendarDays size={16} /> {filters.from || filters.to ? 'Custom range' : 'All dates'} <ChevronDown size={15} />
          </button>
        </div>
        <button className="reset-button" type="button" onClick={reset} disabled={!active && !dateOpen}>
          <RotateCcw size={16} /> Reset
        </button>
      </div>
      {dateOpen && (
        <form className="date-form" id="date-range-form" onSubmit={applyDates} noValidate>
          {['from', 'to'].map((key) => (
            <div className="field" key={key}>
              <label htmlFor={key}>{key === 'from' ? 'Start date' : 'End date'}</label>
              <input id={key} type="date" value={draft[key]} aria-invalid={Boolean(errors[key])}
                aria-describedby={errors[key] ? key + '-error' : undefined}
                onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
              {errors[key] && <span className="field-error" id={key + '-error'}>{errors[key]}</span>}
            </div>
          ))}
          <button className="primary-button" type="submit">Apply range</button>
        </form>
      )}
    </section>
  );
}
