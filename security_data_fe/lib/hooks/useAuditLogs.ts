'use client';

import { useState, useEffect } from 'react';
import { auditLogsApi } from '../api/services';
import type { LogEntry } from '../types';

interface AuditLogFilters {
  startDate?: string;
  endDate?: string;
  userId?: string;
  action?: string;
}

export function useAuditLogs(filters?: AuditLogFilters) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadLogs();
  }, [filters]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const response = await auditLogsApi.getAll();
      setLogs(response.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  return {
    logs,
    loading,
    error,
    refresh: loadLogs,
  };
}
