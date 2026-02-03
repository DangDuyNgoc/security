import gradeModel from "../model/gradeModel.js";
import gradeReportModel from "../model/gradeReportModel.js";
import { encryptData, decryptData } from "../utils/cryptoUtils.js";

export const addGrade = async ({ studentId, subject, score, teacherId }) => {
    const GRADE_SECRET = process.env.KEY_SECRET;
    if (!GRADE_SECRET) throw new Error("Server config error: KEY_SECRET missing");

    // Encrypt score (convert buffer/string)
    const { encryptedData, iv, authTag } = encryptData(score.toString(), GRADE_SECRET);

    const grade = await gradeModel.create({
        studentId,
        subject,
        scoreEncrypted: encryptedData,
        meta: {
            iv,
            authTag
        },
        recordedBy: teacherId
    });

    return grade;
};

export const getStudentGrades = async (studentId) => {
    const GRADE_SECRET = process.env.KEY_SECRET;
    if (!GRADE_SECRET) throw new Error("Server config error: KEY_SECRET missing");

    const grades = await gradeModel.find({ studentId });

    // Decrypt all grades
    return grades.map(g => {
        try {
            const decryptedScore = decryptData(
                g.scoreEncrypted,
                GRADE_SECRET,
                g.meta.iv,
                g.meta.authTag
            );
            return {
                ...g.toObject(),
                score: decryptedScore.toString()
            };
        } catch (e) {
            return {
                ...g.toObject(),
                score: "Error decrypting"
            };
        }
    });
};

export const saveGradeReport = async ({ title, filename, mimetype, buffer, uploadedBy, academicYear, semester }) => {
    const GRADE_SECRET = process.env.KEY_SECRET;
    if (!GRADE_SECRET) throw new Error("Server config error: KEY_SECRET missing");

    // Encrypt the file buffer
    const { encryptedData, iv, authTag } = encryptData(buffer, GRADE_SECRET);

    const report = await gradeReportModel.create({
        title,
        filename,
        mimetype,
        encryptedData,
        meta: { iv, authTag },
        uploadedBy,
        academicYear,
        semester
    });

    return report;
};

export const getAllReports = async () => {
    return gradeReportModel.find()
        .populate("uploadedBy", "fullName email")
        .sort({ createdAt: -1 });
};

export const getGradeReport = async (reportId) => {
    const GRADE_SECRET = process.env.KEY_SECRET;
    if (!GRADE_SECRET) throw new Error("Server config error: KEY_SECRET missing");

    const report = await gradeReportModel.findById(reportId);
    if (!report) throw new Error("Report not found");

    const decryptedBuffer = decryptData(
        report.encryptedData,
        GRADE_SECRET,
        report.meta.iv,
        report.meta.authTag
    );

    return {
        filename: report.filename,
        mimetype: report.mimetype,
        buffer: decryptedBuffer
    };
};

export const getAllGrades = async () => {
    return await gradeModel.find().populate("studentId", "fullName email").sort({ createdAt: -1 });
};
