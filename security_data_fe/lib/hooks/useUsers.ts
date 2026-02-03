'use client';

import { useState, useEffect } from 'react';
import { usersApi } from '../api/services';
import type { CreateUserInput, User } from '../types';

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await usersApi.getAll();
      console.log("HOOK useUsers response:", response.data)
      setUsers(response.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tải danh sách người dùng thất bại');
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (userData: CreateUserInput) => {
    const response = await usersApi.create(userData);
    setUsers((prev) => [...prev, response.data]);
    return response.data;
  };

  const updateUser = async (id: string, userData: Partial<User>) => {
    try {
      const response = await usersApi.update(id, userData);
      setUsers((prev) => prev.map((u) => (u._id === id ? response.data : u)));
      return response.data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cập nhật người dùng thất bại');
      throw err;
    }
  };

  const deleteUser = async (id: string) => {
    try {
      await usersApi.delete(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xóa người dùng thất bại');
      throw err;
    }
  };

  const toggleUserLock = async (
    id: string
  ): Promise<User['status']> => {
    try {
      const response = await usersApi.lock(id);
      setUsers((prev) =>
        prev.map((u) =>
          u._id === id ? { ...u, status: response.data } : u
        )
      );
      return response.data;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Khóa người dùng thất bại');
      throw err;
    }
  };

  const updateUserRoles = async (
    id: string,
    roles: User['roles']
  ): Promise<User['roles']> => {
    try {
      const response = await usersApi.updateRoles(id, roles);
      setUsers((prev) =>
        prev.map((u) =>
          u._id === id ? { ...u, roles: response.data } : u
        )
      );
      return response.data;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Cập nhật vai trò thất bại');
      throw err;
    }
  };

  return {
    users,
    loading,
    error,
    createUser,
    updateUser,
    deleteUser,
    refresh: loadUsers,
    toggleUserLock,
    updateUserRoles,
  };
}