import mongoose from "mongoose";

const gradeSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        subject: {
            type: String,
            required: true
        },
        // Encrypted Score (AES)
        scoreEncrypted: {
            type: Buffer,
            required: true
        },
        // Metadata for decryption
        meta: {
            iv: Buffer,
            authTag: Buffer
        },
        recordedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user"
        }
    },
    { timestamps: true }
);

const gradeModel = mongoose.model("grade", gradeSchema);
export default gradeModel;
