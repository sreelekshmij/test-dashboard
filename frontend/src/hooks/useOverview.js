import { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { fetchServices, fetchUsage, getErrorMessage } from '../services/api';

export function useDebouncedValue(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function useOverview(filters) {
  const [catalog, setCatalog] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const { service, from, to, search } = filters;

  useEffect(() => {
    const controller = new AbortController();
    fetchServices(controller.signal)
      .then(setCatalog)
      .catch((err) => {
        if (!axios.isCancel(err)) toast.error('Could not load the service list.', { id: 'catalog-error' });
      });
    return () => controller.abort();
  }, [revision]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetchUsage({ service, from, to, search }, controller.signal)
      .then((data) => {
        setReport(data);
        toast.dismiss('usage-error');
      })
      .catch((err) => {
        if (axios.isCancel(err)) return;
        const message = getErrorMessage(err);
        setError(message);
        toast.error(message, { id: 'usage-error' });
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [service, from, to, search, revision]);

  return { catalog, report, loading, error, retry: () => setRevision((n) => n + 1) };
}
