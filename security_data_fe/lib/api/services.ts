/* eslint-disable @typescript-eslint/no-explicit-any */
import api from '@/utils/axiosInstance';
import type {
  User,
  SecurityMetrics,
  SystemStatus,
  NetworkTraffic,
  ApiResponse,
  CreateUserInput,
} from '../types';


export const usersApi = {

  // get all users
  getAll: async (): Promise<ApiResponse<User[]>> => {
    const response = await api.get('/users/get-all-users');
    const users = (response.data.users || []).map((u: any) => ({
      ...u,
      id: u._id,
    }));

    return { data: users };
  },

  // create user
  create: async (
    userData: CreateUserInput
  ): Promise<ApiResponse<User>> => {
    const response = await api.post('/auth/register', userData);
    return { data: response.data.user };
  },
  // update user
  update: async (id: string, userData: Partial<User>): Promise<ApiResponse<User>> => {
    const response = await api.put(`/users/update-user/${id}`, userData);
    return { data: response.data.user };
  },

  // delete user
  delete: async (id: string): Promise<ApiResponse<void>> => {
    await api.delete(`/users/delete-user/${id}`);
    return { data: undefined };
  },

  // lock user
  lock: async (id: string): Promise<ApiResponse<User['status']>> => {
    const response = await api.put<{ status: User['status'] }>(
      `/users/lock-user/${id}`
    );
    return { data: response.data.status };
  },

  // update user roles
  updateRoles: async (
    id: string,
    roles: User['roles'],
  ): Promise<ApiResponse<User['roles']>> => {
    const response = await api.put(`/users/update-user-role/${id}`, { roles });
    return { data: response.data.roles };
  },
};


export const dashboardApi = {
  getMetrics: async (): Promise<ApiResponse<SecurityMetrics>> => {
    return {
      data: {
        threatsBlocked: 142,
        activeAlerts: 3,
        scansCompleted: 8943
      }
    };
  },

  getSystemStatus: async (): Promise<ApiResponse<SystemStatus[]>> => {
    return {
      data: [
        { name: 'CPU CORE', value: '34%', status: 'normal' },
        { name: 'MEMORY', value: '12.4GB', status: 'warning' },
        { name: 'NETWORK', value: '1.2Gbps', status: 'normal' },
        { name: 'FIREWALL', value: 'ACTIVE', status: 'normal' },
        { name: 'IDS/IPS', value: 'MONITOR', status: 'normal' },
        { name: 'DB CLUSTER', value: 'SYNCED', status: 'normal' }
      ]
    };
  },

  getNetworkTraffic: async (): Promise<ApiResponse<NetworkTraffic>> => {
    return {
      data: {
        inbound: 45.2,
        outbound: 12.8,
        dataPoints: Array(20).fill(0).map(() => Math.floor(Math.random() * 60) + 20)
      }
    };
  },
};

export const encryptionApi = {
  encrypt: async (files: File[], _keyId: string): Promise<ApiResponse<{ files: string[] }>> => {

    return {
      data: {
        files: files.map(f => f.name + '.enc')
      }
    };
  },

  decrypt: async (fileId: string, _keyId: string): Promise<ApiResponse<{ url: string }>> => {

    return {
      data: {
        url: `/download/${fileId}`
      }
    };
  },
};

export const settingsApi = {
  get: async (): Promise<ApiResponse<Record<string, unknown>>> => {
    return { data: {} };
  },


  update: async (settings: Record<string, unknown>): Promise<ApiResponse<Record<string, unknown>>> => {
    return { data: settings };
  },

};
