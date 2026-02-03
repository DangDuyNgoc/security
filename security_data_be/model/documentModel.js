import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },
        filename: {
            type: String,
            required: true
        },
        encryptedPath: {
            type: String,
            required: true
        },
        mimeType: {
            type: String,
            required: true
        },
        size: {
            type: Number,
            required: true
        },
        metadata: {
            salt: String,
            iv: String,
            authTag: String,
            isFolder: Boolean
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            default: null
        },
        fileHash: {
            type: String
        },
        decryptionAttempts: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);
//abc
const documentModel = mongoose.model("secureDocument", documentSchema);
export default documentModel;
