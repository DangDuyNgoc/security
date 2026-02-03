'use client';

import { useState, useEffect } from 'react';
import { threatsApi } from '../api/services';
import type { Threat } from '../types';

export function useThreats() {
  const [threats, setThreats] = useState<Threat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadThreats();
    const unsubscribe = threatsApi.subscribe((newThreat) => {
      setThreats((prev) => [newThreat, ...prev.slice(0, 6)]);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const loadThreats = async () => {
    try {
      setLoading(true);
      const response = await threatsApi.getAll();
      setThreats(response.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load threats');
    } finally {
      setLoading(false);
    }
  };

  return {
    threats,
    loading,
    error,
    refresh: loadThreats,
  };
}
