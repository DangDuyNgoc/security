import * as gradeService from "../services/gradeService.js";
import auditService from "../services/auditService.js";

export const addGradeController = async (req, res) => {
    try {
        const { studentId, subject, score } = req.body;

        const grade = await gradeService.addGrade({
            studentId,
            subject,
            score,
            teacherId: req.user.id
        });

        res.status(201).json({ success: true, gradeId: grade._id });

        await auditService.logAction({
            action: "GRADE_ADD",
            modifyBy: req.user.id,
            description: `Added grade for student ${studentId} in subject ${subject}`
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getStudentGradesController = async (req, res) => {
    try {
        const { studentId } = req.params;

        // Students can only view their own grades
        if (req.user.roles.includes('student') && req.user.id.toString() !== studentId) {
            return res.status(403).json({ success: false, message: "Forbidden: You can only access your own grades" });
        }

        const grades = await gradeService.getStudentGrades(studentId);
        res.json({ success: true, grades });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getAllGradesController = async (req, res) => {
    try {
        const grades = await gradeService.getAllGrades();
        res.json({ success: true, grades });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const uploadGradeReportController = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "No file uploaded" });
        }

        const { title, academicYear, semester } = req.body;

        const report = await gradeService.saveGradeReport({
            title,
            filename: req.file.originalname,
            mimetype: req.file.mimetype,
            buffer: req.file.buffer,
            uploadedBy: req.user.id,
            academicYear,
            semester
        });

        res.status(201).json({ success: true, reportId: report._id });

        await auditService.logAction({
            action: "GRADE_REPORT_UPLOAD",
            modifyBy: req.user.id,
            description: `Uploaded grade report '${title}' (${academicYear} - ${semester})`
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getAllReportsController = async (req, res) => {
    try {
        const reports = await gradeService.getAllReports();
        res.json({ success: true, reports });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const downloadGradeReportController = async (req, res) => {
    try {
        const { reportId } = req.params;
        const report = await gradeService.getGradeReport(reportId);

        res.set({
            "Content-Type": report.mimetype,
            "Content-Disposition": `attachment; filename="${report.filename}"`
        });

        res.send(report.buffer);

        await auditService.logAction({
            action: "GRADE_REPORT_DOWNLOAD",
            modifyBy: req.user.id,
            description: `Downloaded grade report: ${report.filename}`
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};
