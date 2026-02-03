'use client';

import { useEffect, useState, useCallback } from 'react';
import { examApi } from '../api/examService';
import type { Exam, CreateExamInput } from '../types';

export function useExams() {
    const [exams, setExams] = useState<Exam[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadExams = useCallback(async () => {
        try {
            setLoading(true);
            const response = await examApi.getAll();
            setExams(response.data);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load exams');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadExams();
    }, [loadExams]);

    const createExam = async (input: CreateExamInput) => {
        try {
            await examApi.create(input);
            await loadExams();
        } catch (err) {
            throw err;
        }
    };

    const getChallenge = async (examId: string) => {
        const response = await examApi.getChallenge(examId);
        return response.data;
    };

    const submitSignature = async (examId: string, challenge: string, passphrase: string) => {
        await examApi.submitSignature(examId, challenge, passphrase);
        await loadExams();
    };

    const openExam = async (examId: string) => {
        const response = await examApi.open(examId);
        return response.data;
    };

    return {
        exams,
        loading,
        error,
        refresh: loadExams,
        createExam,
        getChallenge,
        submitSignature,
        openExam,
    };
}
