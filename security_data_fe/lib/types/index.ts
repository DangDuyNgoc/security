export interface User {
  _id: string;
  fullName: string;
  email: string;
  roles: ('admin'
    | 'principal'
    | 'teacher'
    | 'student'
    | 'department'
    | 'unit'
    | 'division')[];
  status?: 'active' | 'locked' | 'disabled';
  phone?: string | null;
  createdAt?: string;
}

export type CreateUserInput = {
  fullName: string;
  email: string;
  roles: ('admin'
    | 'principal'
    | 'teacher'
    | 'student'
    | 'department'
    | 'unit'
    | 'division')[];
  phone?: string;
};

export interface EncryptionKey {
  id: string;
  type: 'RSA-4096' | 'AES-256';
  owner: string;
  created: string;
  status: 'Active' | 'Revoked' | 'Expiring';
}

export interface Threat {
  id: string;
  type: string;
  severity: 'high' | 'medium' | 'low';
  timestamp: string;
  source: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  ip: string;
  status: 'Success' | 'Warning' | 'Failed';
  details: string;
}

export interface SecurityMetrics {
  threatsBlocked: number;
  activeAlerts: number;
  scansCompleted: number;
}

export interface SystemStatus {
  name: string;
  value: string;
  status: 'normal' | 'warning' | 'error';
}

export interface NetworkTraffic {
  inbound: number;
  outbound: number;
  dataPoints: number[];
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface UserKey {
  userId: string;
  fullName: string;
  email: string;
  roles: string[];

  hasKey: boolean;
  keyType: 'RSA-4096';

  encAlg?: string | null;
  kdf?: string | null;
  createdAt?: string | null;

  status: 'Active' | 'Revoked';
  accountStatus: 'active' | 'locked' | 'disabled';
}
export interface ExamApproval {
  _id: string;
  examId: string;
  teacherApproved: boolean;
  principalApproved: boolean;
  teacherApprovedAt?: string;
  principalApprovedAt?: string;
}

export interface Exam {
  _id: string;
  title: string;
  unlockAt: string;
  createdBy: User;
  createdAt: string;
  approval: ExamApproval | null;
}

export interface CreateExamInput {
  title: string;
  content: string;
  unlockAt: string;
}

export interface Grade {
  _id: string;
  studentId: string | User;
  subject: string;
  score: string; // Decrypted
  recordedBy: string | User;
  createdAt: string;
}

export interface GradeReport {
  _id: string;
  title: string;
  filename: string;
  mimetype: string;
  uploadedBy: User;
  academicYear: string;
  semester: string;
  createdAt: string;
}

export interface Document {
  _id: string;
  senderId: User;
  recipientId: User;
  title: string;
  filename: string;
  mimetype: string;
  fileSize: number;
  createdAt: string;
}
