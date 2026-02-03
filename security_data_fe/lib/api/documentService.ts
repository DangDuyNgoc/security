/* eslint-disable @typescript-eslint/no-explicit-any */
import api from '@/utils/axiosInstance';
import type { ApiResponse, Document } from '../types';

export const documentApi = {
    // Send encrypted document
    send: async (formData: FormData): Promise<ApiResponse<any>> => {
        const response = await api.post('/documents/send', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return { data: response.data };
    },

    // Get my documents (sent and received)
    getAll: async (): Promise<ApiResponse<Document[]>> => {
        const response = await api.get('/documents/get-all-documents');
        return { data: response.data.documents };
    },

    // Get encrypted document data for client-side decryption
    download: async (docId: string, passphrase: string): Promise<any> => {
        const response = await api.post(`/documents/read-document/${docId}`, { passphrase });
        return response.data.document;
    },

    // Get user's encrypted private key
    getPrivateKey: async (): Promise<string> => {
        const response = await api.get('/users/private-key');
        return response.data.privateKeyEncrypted;
    },
};
