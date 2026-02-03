/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import { gradeApi } from '../api/gradeService';
import { GradeReport } from '../types';
import { toast } from 'sonner';

export function useGradeReports() {
    const [reports, setReports] = useState<GradeReport[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadReports = async () => {
        try {
            setLoading(true);
            const response = await gradeApi.getAllReports();
            setReports(response.data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Tải báo cáo thất bại');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReports();
    }, []);

    const uploadReport = async (formData: FormData) => {
        try {
            setLoading(true);
            await gradeApi.uploadReport(formData);
            toast.success('Báo cáo điểm đã được tải lên và mã hóa thành công');
            await loadReports();
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Tải lên thất bại';
            toast.error(msg);
            throw new Error(msg);
        } finally {
            setLoading(false);
        }
    };

    const downloadReport = async (reportId: string, filename: string) => {
        try {
            setLoading(true);
            const blob = await gradeApi.downloadReport(reportId);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            toast.success('Báo cáo đã được tải xuống và giải mã');
        } catch (err: any) {
            toast.error('Tải xuống/Giải mã báo cáo thất bại');
        } finally {
            setLoading(false);
        }
    };

    return {
        reports,
        loading,
        error,
        refresh: loadReports,
        uploadReport,
        downloadReport,
    };
}
