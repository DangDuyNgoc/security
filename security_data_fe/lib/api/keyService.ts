/* eslint-disable @typescript-eslint/no-explicit-any */
import api from '@/utils/axiosInstance';
import type {
    UserKey,
    ApiResponse,
} from '../types';

export const keysApi = {
    // GET /keys
    getAll: async (): Promise<ApiResponse<UserKey[]>> => {
        const response = await api.get('/keys/get-keys');
        return { data: response.data.keys };
    },

    // POST /keys/generate
    generate: async (userId?: string, passphrase?: string): Promise<ApiResponse<void>> => {
        const data: any = {};
        if (userId) data.userId = userId;
        if (passphrase) data.passphrase = passphrase;
        await api.post('/keys/generate', data);
        return { data: undefined };
    },

    // POST /keys/revoke
    revoke: async (userId?: string): Promise<ApiResponse<void>> => {
        await api.post('/keys/revoke', userId ? { userId } : {});
        return { data: undefined };
    },

    // GET /keys/backup
    exportOne: async (userId: string): Promise<ApiResponse<Blob>> => {
        const response = await api.get(`/keys/backup/${userId}`, {
            responseType: 'blob',
        });
        return { data: response.data };
    },

    // POST /keys/restore
    restore: async (file: File): Promise<ApiResponse<void>> => {
        const formData = new FormData();
        formData.append('file', file);

        await api.post('/keys/restore', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });

        return { data: undefined };
    },
};