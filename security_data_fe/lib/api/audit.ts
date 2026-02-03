import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface AuditLogMock {
    _id: string;
    action: string;
    modifyBy?: {
        _id: string;
        fullName: string;
        email: string;
    };
    description: string;
    modifyDate: string;
}

export const getAuditLogs = async (params?: {
    page?: number;
    limit?: number;
    action?: string;
    status?: string;
}) => {
    try {
        const response = await axios.get(`${API_URL}/audit`, {
            params,
            withCredentials: true
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching audit logs:", error);
        throw error;
    }
};
