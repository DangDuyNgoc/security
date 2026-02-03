import api from '@/utils/axiosInstance';

/**
 * Encryption API Service
 * Handles communication with the Backend Encryption Module.
 */
export const encryptionService = {

    /**
     * Encrypt plain text using password
     */
    encryptText: async (text: string, password: string) => {
        const response = await api.post('/encryption/text/encrypt', {
            text,
            password,
        });
        return response.data; // { success: true, result: { encrypted, salt, iv, authTag } }
    },

    /**
     * Decrypt text
     */
    decryptText: async (data: { encrypted: string; password: string; salt: string; iv: string; authTag: string }) => {
        const response = await api.post('/encryption/text/decrypt', data);
        return response.data; // { success: true, decrypted: string }
    },

    // --- File Operations ---

    /**
     * Encrypt a single file
     * Returns: JSON with file metadata
     */
    encryptFile: async (file: File, password: string) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('password', password);

        const response = await api.post('/encryption/file', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    /**
     * Encrypt multiple files (Batch)
     * Backend will Zip them first.
     */
    encryptBatch: async (files: File[], password: string) => {
        const formData = new FormData();
        files.forEach((file) => {
            // Check for webkitRelativePath to preserve folder structure
            const filename = (file.webkitRelativePath && file.webkitRelativePath.length > 0) ? file.webkitRelativePath : file.name;
            formData.append('files', file, filename);
            // Explicitly send paths as a separate array to guarantee preservation
            formData.append('filePaths', filename);
        });
        formData.append('password', password);

        const response = await api.post('/encryption/batch', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    /**
     * Decrypt a file by ID
     */
    decryptFile: async (fileId: string, password: string) => {
        const response = await api.post(
            `/encryption/decrypt-file/${fileId}`,
            { password },
            {
                responseType: 'blob', // Important for file download
            }
        );
        return response; 
    }
};
