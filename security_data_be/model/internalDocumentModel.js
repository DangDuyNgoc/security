import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
    {
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        recipientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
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
        fileSize: {
            type: Number,
            required: true
        },
        // Content encrypted with AES
        encryptedContent: {
            type: Buffer,
            required: true
        },
        // AES key for this document, encrypted with Recipient's Public Key (RSA)
        encryptedFileKey: {
            type: Buffer,
            required: true
        },
        // Allows sender to read 
        encryptedFileKeyForSender: {
            type: Buffer,
            default: null
        },
        // AES Metadata
        meta: {
            iv: Buffer,
            authTag: Buffer
        }
    },
    { timestamps: true }
);

const documentModel = mongoose.model("internalDocument", documentSchema);
export default documentModel;
