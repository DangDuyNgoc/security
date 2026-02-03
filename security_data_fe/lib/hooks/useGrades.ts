/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { gradeApi } from '../api/gradeService';
import { Grade } from '../types';

export function useGrades(studentId?: string) {
    const [grades, setGrades] = useState<Grade[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadAllGrades = async () => {
        try {
            setLoading(true);
            const response = await gradeApi.getAll();
            setGrades(response.data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Tải danh sách điểm thất bại');
        } finally {
            setLoading(false);
        }
    };

    const loadStudentGrades = async (id: string) => {
        try {
            setLoading(true);
            const response = await gradeApi.getByStudent(id);
            setGrades(response.data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Tải điểm của học sinh thất bại');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (studentId) {
            loadStudentGrades(studentId);
        } else {
            loadAllGrades();
        }
    }, [studentId]);

    const addGrade = async (data: { studentId: string; subject: string; score: number | string }) => {
        try {
            setLoading(true);
            await gradeApi.add(data);
            await loadAllGrades();
            return { success: true };
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Thêm điểm thất bại';
            setError(msg);
            throw new Error(msg);
        } finally {
            setLoading(false);
        }
    };

    return {
        grades,
        loading,
        error,
        refresh: loadAllGrades,
        addGrade,
    };
}
