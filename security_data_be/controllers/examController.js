import * as examService from "../services/examService.js";
import auditService from "../services/auditService.js";
import userModel from "../model/userModel.js";
import examApprovalModel from "../model/examApprovalModel.js";
import examModel from "../model/examModel.js";

export const createExamController = async (req, res) => {
    try {
        const { title, content, unlockAt } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                message: "title is required"
            });
        }

        if (!content) {
            return res.status(400).json({
                success: false,
                message: "content is required"
            });
        }

        if (!unlockAt) {
            return res.status(400).json({
                success: false,
                message: "unlockAt is required"
            });
        }

        // Fetch keys
        const teacher = await userModel.findById(req.user.id);

        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const principal = await userModel.findOne({ roles: "principal", status: "active" });

        if (!principal) {
            return res.status(404).json({ success: false, message: "Principal not found" });
        }

        if (!teacher.publicKeyPem) {
            return res.status(400).json({ success: false, message: "Teacher must have key pairs generated first" });
        }

        if (!principal.publicKeyPem) {
            return res.status(400).json({ success: false, message: "Principal must have key pairs generated first" });
        }

        const exam = await examService.createExam({
            title,
            content,
            unlockAt: new Date(unlockAt),
            teacherPublicKey: teacher.publicKeyPem,
            principalPublicKey: principal.publicKeyPem,
            teacherId: req.user.id
        });

        await examApprovalModel.create({
            examId: exam._id
        });

        res.status(201).json({ success: true, examId: exam._id });

        await auditService.logAction({
            action: "EXAM_CREATE",
            modifyBy: req.user.id,
            description: `Created exam: ${title}`
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const openExamController = async (req, res) => {
    try {
        const { examId, teacherPassphrase, principalPassphrase } = req.body;

        const content = await examService.openExam({
            examId,
            requester: req.user,
            teacherPassphrase,
            principalPassphrase
        });

        res.json({ success: true, content });

        await auditService.logAction({
            action: "EXAM_OPEN",
            modifyBy: req.user.id,
            description: `Opened exam ${examId}`
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

export const getExamsController = async (req, res) => {
    try {
        const exams = await examService.getAllExams();
        res.json({ success: true, exams });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getExamChallengeController = async (req, res) => {
    const { examId } = req.params;

    const exam = await examModel.findById(examId);
    if (!exam) {
        return res.status(404).json({ success: false, message: "Exam not found" });
    }

    const challenge = await examService.buildChallenge(exam);
    res.json({ success: true, challenge });
};

export const submitExamSignatureController = async (req, res) => {
    try {
        const { examId, passphrase } = req.body;

        const result = await examService.submitSignature({
            examId,
            user: req.user,
            passphrase
        });

        res.json({
            success: true,
            result
        });

        await auditService.logAction({
            action: "EXAM_SIGN_URGE",
            modifyBy: req.user.id,
            description: `Submitted signature for exam ${examId}`
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};