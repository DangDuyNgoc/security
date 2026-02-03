'use client';

import { useEffect, useState } from 'react';
import { keysApi } from '../api/keyService';
import type { UserKey } from '../types';

export function useKeys() {
  const [keys, setKeys] = useState<UserKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadKeys();
  }, []);

  const loadKeys = async () => {
    try {
      setLoading(true);
      const response = await keysApi.getAll();
      setKeys(response.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tải danh sách khóa thất bại');
    } finally {
      setLoading(false);
    }
  };

  const generateKey = async (userId?: string, passphrase?: string) => {
    await keysApi.generate(userId, passphrase);
    await loadKeys();
  };

  const revokeKey = async (userId?: string) => {
    await keysApi.revoke(userId);
    await loadKeys();
  };

  const restoreKeys = async (file: File) => {
    await keysApi.restore(file);
    await loadKeys();
  };

  const exportKey = async (userId: string) => {
    const response = await keysApi.exportOne(userId);

    const url = window.URL.createObjectURL(response.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `key-backup-${userId}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };


  return {
    keys,
    loading,
    error,
    refresh: loadKeys,
    generateKey,
    revokeKey,
    restoreKeys,
    exportKey,
  };
}
