/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect, useCallback } from 'react';
import { documentApi } from '../api/documentService';
import { Document } from '../types';
import { toast } from 'sonner';

export function useDocuments() {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(false);
    const [isDecryptionModalOpen, setDecryptionModalOpen] = useState(false);
    const [selectedDoc, setSelectedDoc] = useState<{ id: string, filename: string } | null>(null);
    const [customToast, setCustomToast] = useState<{ message: string, type: "success" | "error" } | null>(null);
    const showToast = (message: string, type: "success" | "error") => {
        setCustomToast({ message, type });
        setTimeout(() => setCustomToast(null), 3000);
    };

    const loadDocuments = useCallback(async () => {
        try {
            setLoading(true);
            const response = await documentApi.getAll();
            setDocuments(response.data);
        } catch (err: any) {
            showToast(err.response?.data?.message || 'Tải danh sách tài liệu thất bại', 'error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDocuments();
    }, [loadDocuments]);

    const sendDocument = async (formData: FormData) => {
        try {
            setLoading(true);
            await documentApi.send(formData);
            showToast('Tài liệu đã được mã hóa và gửi thành công', 'success');
            await loadDocuments();
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Gửi tài liệu thất bại';
            showToast(msg, 'error');
            throw new Error(msg);
        } finally {
            setLoading(false);
        }
    };

    const initiateDownload = (id: string, filename: string) => {
        setSelectedDoc({ id, filename });
        setDecryptionModalOpen(true);
    };

    // Execute Decryption
    const handleDecryptAndDownload = async (passphrase: string) => {
        if (!selectedDoc) return;
        setDecryptionModalOpen(false);

        try {
            setLoading(true);
            showToast('Đang truy xuất và giải mã...', 'success');

            // Fetch encrypted document with passphrase and server-side decryption
            const decryptedDoc = await documentApi.download(selectedDoc.id, passphrase);

            // Convert base64 to Blob
            const binaryString = atob(decryptedDoc.buffer);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            const decryptedBlob = new Blob([bytes], { type: decryptedDoc.mimetype });

            // Create and trigger download
            const url = window.URL.createObjectURL(decryptedBlob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', selectedDoc.filename);
            document.body.appendChild(link);
            link.click();

            // Clean up
            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);

            showToast('Giải mã thành công. Đang tải xuống...', 'success');
        } catch (err: any) {
            console.error('Download Error:', err);
            showToast('Giải mã thất bại. Mật khẩu không chính xác hoặc dữ liệu bị hỏng.', 'error');
        } finally {
            setLoading(false);
            setSelectedDoc(null);
        }
    };

    return {
        documents,
        loading,
        refresh: loadDocuments,
        sendDocument,
        initiateDownload,
        handleDecryptAndDownload,
        isDecryptionModalOpen,
        setDecryptionModalOpen,
        selectedDoc,
        customToast,
    };
}
