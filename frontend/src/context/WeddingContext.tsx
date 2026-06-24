import React, { createContext, useContext, useState, useCallback } from 'react';
import { Wedding, DashboardEvent } from '../types';
import { api } from '../services/api';

interface WeddingContextValue {
  wedding: Wedding | null;
  dashboardEvents: DashboardEvent[];
  loading: boolean;
  setCurrentWedding: (weddingId: string) => Promise<void>;
  reloadDashboard: () => Promise<void>;
  clearWedding: () => void;
}

const WeddingContext = createContext<WeddingContextValue | null>(null);

export function WeddingProvider({ children }: { children: React.ReactNode }) {
  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [dashboardEvents, setDashboardEvents] = useState<DashboardEvent[]>([]);
  const [loading, setLoading] = useState(false);

  const setCurrentWedding = useCallback(async (weddingId: string) => {
    setLoading(true);
    try {
      const [w, dashboard] = await Promise.all([
        api.get<Wedding>(`/api/weddings/${weddingId}`),
        api.get<{ weddingId: string; events: DashboardEvent[] }>(`/api/weddings/${weddingId}/dashboard`),
      ]);
      setWedding(w);
      setDashboardEvents(dashboard.events);
    } finally {
      setLoading(false);
    }
  }, []);

  const reloadDashboard = useCallback(async () => {
    if (!wedding) return;
    const dashboard = await api.get<{ weddingId: string; events: DashboardEvent[] }>(
      `/api/weddings/${wedding.id}/dashboard`
    );
    setDashboardEvents(dashboard.events);
  }, [wedding]);

  const clearWedding = useCallback(() => {
    setWedding(null);
    setDashboardEvents([]);
  }, []);

  return (
    <WeddingContext.Provider value={{ wedding, dashboardEvents, loading, setCurrentWedding, reloadDashboard, clearWedding }}>
      {children}
    </WeddingContext.Provider>
  );
}

export function useWeddingContext(): WeddingContextValue {
  const ctx = useContext(WeddingContext);
  if (!ctx) throw new Error('useWeddingContext must be used within WeddingProvider');
  return ctx;
}
