/* eslint-disable @typescript-eslint/no-explicit-any */
import api from '@/utils/axiosInstance';
import type {
    Exam,
    ApiResponse,
    CreateExamInput
} from '../types';

export const examApi = {
    // GET /exams
    getAll: async (): Promise<ApiResponse<Exam[]>> => {
        const response = await api.get('/exams/get-all-exams');
        return { data: response.data.exams };
    },

    // POST /exams/create
    create: async (input: CreateExamInput): Promise<ApiResponse<{ examId: string }>> => {
        const response = await api.post('/exams/create', input);
        return { data: response.data };
    },

    // GET /exams/:examId/challenge
    getChallenge: async (examId: string): Promise<ApiResponse<string>> => {
        const response = await api.get(`/exams/${examId}/challenge`);
        return { data: response.data.challenge };
    },

    // POST /exams/submit-signature
    submitSignature: async (examId: string, challenge: string, passphrase: string): Promise<ApiResponse<any>> => {
        const response = await api.post('/exams/submit-signature', { examId, challenge, passphrase });
        return { data: response.data.result };
    },

    // POST /exams/open
    open: async (examId: string): Promise<ApiResponse<string>> => {
        const response = await api.post('/exams/open', { examId });
        return { data: response.data.content };
    }
};
