/* eslint-disable @typescript-eslint/no-explicit-any */
import api from '@/utils/axiosInstance';
import type { ApiResponse, Grade, GradeReport } from '../types';

export const gradeApi = {
    // Individual Grades
    add: async (data: { studentId: string; subject: string; score: number | string }): Promise<ApiResponse<any>> => {
        const response = await api.post('/grades/add-grade', data);
        return { data: response.data };
    },

    getByStudent: async (studentId: string): Promise<ApiResponse<Grade[]>> => {
        const response = await api.get(`/grades/${studentId}`);
        return { data: response.data.grades };
    },

    getAll: async (): Promise<ApiResponse<Grade[]>> => {
        const response = await api.get('/grades/all');
        return { data: response.data.grades };
    },

    // Grade Reports
    uploadReport: async (formData: FormData): Promise<ApiResponse<any>> => {
        const response = await api.post('/grades/reports', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return { data: response.data };
    },

    getAllReports: async (): Promise<ApiResponse<GradeReport[]>> => {
        const response = await api.get('/grades/reports/list');
        return { data: response.data.reports };
    },

    downloadReport: async (reportId: string): Promise<Blob> => {
        const response = await api.get(`/grades/reports/download/${reportId}`, {
            responseType: 'blob',
        });
        return response.data;
    },
};
