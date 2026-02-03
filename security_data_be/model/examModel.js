import mongoose from "mongoose";

const examSchema = new mongoose.Schema({
    title: String,

    encryptedContent: Buffer,
    iv: Buffer,
    authTag: Buffer,

    // system-stored AES key encrypted
    systemEncryptedAes: Buffer,
    systemAesIv: Buffer,
    systemAesAuthTag: Buffer,

    unlockAt: Date,

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }
}, { timestamps: true });

const examModel = mongoose.model("exam", examSchema);

export default examModel;
