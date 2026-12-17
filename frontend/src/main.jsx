import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

function App() {
  const [apiStatus, setApiStatus] = useState('connecting');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/health', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('API unavailable');
        return response.json();
      })
      .then((data) => setApiStatus(data.status === 'ok' ? 'connected' : 'offline'))
      .catch((error) => {
        if (error.name !== 'AbortError') setApiStatus('offline');
      });
    return () => controller.abort();
  }, []);

  return (
    <main className="page">
      <header className="header">
        <span className="eyebrow">Operations</span>
        <h1>Service dashboard</h1>
        <p>Daily visibility into service usage and health.</p>
      </header>
      <section className="panel" aria-live="polite">
        <h2>Dashboard setup</h2>
        <p>API connection</p>
        <span className={`status ${apiStatus}`}>
          {apiStatus === 'connecting' ? 'Connecting' : apiStatus === 'connected' ? 'Connected' : 'Offline'}
        </span>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
