import mongoose from "mongoose";

const gradeReportSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },
        filename: {
            type: String,
            required: true
        },
        mimetype: {
            type: String,
            required: true
        },
        // Encrypted File Content (AES)
        encryptedData: {
            type: Buffer,
            required: true
        },
        // Metadata for decryption
        meta: {
            iv: Buffer,
            authTag: Buffer
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        academicYear: String,
        semester: String
    },
    { timestamps: true }
);

const gradeReportModel = mongoose.model("gradeReport", gradeReportSchema);
export default gradeReportModel;
