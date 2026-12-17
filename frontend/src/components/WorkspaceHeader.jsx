import React from 'react';
import { Activity, LayoutDashboard } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export default function WorkspaceHeader({ connected, loading }) {
  return (
    <header className="workspace-header">
      <div className="header-inner">
        <NavLink to="/" className="brand" aria-label="Service Pulse home">
          <span className="brand-mark"><Activity size={23} strokeWidth={2.4} /></span>
          <span>Service Pulse</span>
        </NavLink>
        <span className="header-divider" />
        <nav aria-label="Main navigation">
          <NavLink to="/" end className="nav-item">
            <LayoutDashboard size={16} /> Overview
          </NavLink>
        </nav>
        <span className={`connection ${connected ? 'is-connected' : ''}`}>
          <span className="connection-dot" />
          {connected ? 'API connected' : loading ? 'Connecting' : 'API unavailable'}
        </span>
      </div>
    </header>
  );
}
