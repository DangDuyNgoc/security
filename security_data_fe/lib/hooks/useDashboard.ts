'use client';

import { useState, useEffect } from 'react';
import { dashboardApi } from '../api/services';
import type { SecurityMetrics, SystemStatus, NetworkTraffic } from '../types';

export function useDashboard() {
  const [metrics, setMetrics] = useState<SecurityMetrics | null>(null);
  const [systemStatus, setSystemStatus] = useState<SystemStatus[]>([]);
  const [networkTraffic, setNetworkTraffic] = useState<NetworkTraffic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [metricsRes, statusRes, trafficRes] = await Promise.all([
        dashboardApi.getMetrics(),
        dashboardApi.getSystemStatus(),
        dashboardApi.getNetworkTraffic(),
      ]);
      setMetrics(metricsRes.data);
      setSystemStatus(statusRes.data);
      setNetworkTraffic(trafficRes.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  return {
    metrics,
    systemStatus,
    networkTraffic,
    loading,
    error,
    refresh: loadDashboardData,
  };
}
