import crypto from "crypto";
import Exam from "../model/examModel.js";
import ExamKeyEnvelope from "../model/examKeyEnvelope.js";
import { encryptData, decryptData, rsaPublicEncrypt, rsaPrivateDecrypt, decryptPrivateKey, decryptPrivateKeyWithPassphrase } from "../utils/cryptoUtils.js";
import { signChallenge, verifySignature } from "../utils/signatureUtils.js";
import userModel from "../model/userModel.js";
import examApprovalModel from "../model/examApprovalModel.js";

const AES_KEY_LENGTH = 32;


export const buildChallenge = (exam) => {
    return crypto
        .createHash("sha256")
        .update(`${exam._id}:${exam.unlockAt.toISOString()}:OPEN_EXAM`)
        .digest("hex");
};

/**
 * Create encrypted exam with time-lock & dual authorization
 */
export const createExam = async ({
    title,
    content,
    unlockAt,
    teacherPublicKey,
    principalPublicKey,
    teacherId
}) => {

    // Generate AES key for exam
    const examAESKey = crypto.randomBytes(AES_KEY_LENGTH);

    // Encrypt exam content
    const { encryptedData, iv, authTag } = encryptData(
        content,
        examAESKey.toString("hex")
    );

    // Save exam
    const exam = await Exam.create({
        title,
        encryptedContent: encryptedData,
        iv,
        authTag,
        unlockAt,
        createdBy: teacherId
    });

    // Encrypt AES key with teacher & principal public keys
    await ExamKeyEnvelope.create({
        examId: exam._id,
        teacherKeyEncrypted: rsaPublicEncrypt(examAESKey, teacherPublicKey),
        principalKeyEncrypted: rsaPublicEncrypt(examAESKey, principalPublicKey)
    });

    return exam;
};

/**
 * Open exam 
 */
export const openExam = async ({ examId, requester }) => {
    // Load exam
    const exam = await Exam.findById(examId);
    if (!exam) throw new Error("Exam not found");

    // Time-lock
    if (Date.now() < exam.unlockAt.getTime()) {
        throw new Error("Exam is time-locked");
    }

    const approval = await examApprovalModel.findOne({ examId });
    if (!approval ||
        !approval.teacherApproved ||
        !approval.principalApproved) {
        throw new Error("Both teacher and principal must approve");
    }

    // Load key envelope
    const envelope = await ExamKeyEnvelope.findOne({ examId });
    if (!envelope) throw new Error("Exam key envelope missing");

    // Load teacher & principal
    const teacher = await userModel.findById(exam.createdBy);
    const principal = await userModel.findOne({ roles: "principal" });

    if (!teacher || !principal) {
        throw new Error("Authorization parties missing");
    }

    // Decrypt AES key (dual control)
    if (exam.systemEncryptedAes) {
        const aesHex = decryptData(
            exam.systemEncryptedAes,
            process.env.KEY_SECRET,
            exam.systemAesIv,
            exam.systemAesAuthTag
        );

        const content = decryptData(
            exam.encryptedContent,
            aesHex.toString('utf8'),
            exam.iv,
            exam.authTag
        );

        return content.toString('utf8');
    }

    const teacherPrivateKeyPem = decryptPrivateKey(teacher.privateKeyEncrypted);
    const aesFromTeacher = rsaPrivateDecrypt(
        envelope.teacherKeyEncrypted,
        teacherPrivateKeyPem
    );

    const principalPrivateKeyPem = decryptPrivateKey(principal.privateKeyEncrypted);
    const aesFromPrincipal = rsaPrivateDecrypt(
        envelope.principalKeyEncrypted,
        principalPrivateKeyPem
    );

    if (!aesFromTeacher.equals(aesFromPrincipal)) {
        throw new Error("AES key mismatch");
    }

    // Decrypt exam content
    const content = decryptData(
        exam.encryptedContent,
        aesFromTeacher.toString("hex"),
        exam.iv,
        exam.authTag
    );

    return content.toString("utf8");
};

export const getAllExams = async () => {
    const exams = await Exam.find()
        .populate("createdBy", "fullName email roles")
        .sort({ createdAt: -1 });

    const results = await Promise.all(exams.map(async (exam) => {
        const approval = await examApprovalModel.findOne({ examId: exam._id });
        return {
            ...exam.toObject(),
            approval: approval || null
        };
    }));

    return results;
};

export const submitSignature = async ({
    examId,
    user,
    passphrase
}) => {
    if (!passphrase) {
        throw new Error("Passphrase is required");
    }

    const exam = await Exam.findById(examId);
    if (!exam) {
        throw new Error("Exam not found");
    }

    const approval = await examApprovalModel.findOne({ examId });
    if (!approval) {
        throw new Error("Exam approval record not found");
    }

    // rebuild challenge
    const challenge = crypto
        .createHash("sha256")
        .update(`${exam._id}:${exam.unlockAt.toISOString()}:OPEN_EXAM`)
        .digest("hex");

    // Load full user record
    const fullUser = await userModel.findById(user.id);
    if (!fullUser) throw new Error("User record not found");

    // Decrypt User's Private Key using passphrase
    const privateKeyPem = await decryptPrivateKeyWithPassphrase(fullUser.privateKeyEncrypted, passphrase);

    // Generate Real Signature
    const realSignature = signChallenge(privateKeyPem, challenge);

    // verify signature
    const isValid = verifySignature(
        fullUser.publicKeyPem,
        challenge,
        realSignature
    );

    if (!isValid) {
        throw new Error("Internal error: Failed to verify generated signature");
    }

    // store approval
    if (user.roles.includes("teacher")) {
        approval.teacherApproved = true;
        approval.teacherSignature = realSignature;
        approval.teacherApprovedAt = new Date();
    }

    if (user.roles.includes("principal")) {
        approval.principalApproved = true;
        approval.principalSignature = realSignature;
        approval.principalApprovedAt = new Date();
    }

    await approval.save();

    if (approval.teacherApproved && approval.principalApproved) {
        try {
            const envelope = await ExamKeyEnvelope.findOne({ examId });
            if (envelope) {
                // Determine which envelope to decrypt based on signer role
                let aesBuffer = null;
                if (user.roles.includes("teacher") && envelope.teacherKeyEncrypted) {
                    aesBuffer = rsaPrivateDecrypt(envelope.teacherKeyEncrypted, privateKeyPem);
                } else if (user.roles.includes("principal") && envelope.principalKeyEncrypted) {
                    aesBuffer = rsaPrivateDecrypt(envelope.principalKeyEncrypted, privateKeyPem);
                }

                if (aesBuffer) {
                    // store system-encrypted AES on exam
                    const { encryptedData, iv, authTag } = encryptData(aesBuffer.toString('hex'), process.env.KEY_SECRET);
                    exam.systemEncryptedAes = encryptedData;
                    exam.systemAesIv = iv;
                    exam.systemAesAuthTag = authTag;
                    await exam.save();
                }
            }
        } catch (e) {
            console.error("Failed to persist system-encrypted AES:", e.message || e);
        }
    }

    return {
        teacherApproved: approval.teacherApproved,
        principalApproved: approval.principalApproved
    };
};