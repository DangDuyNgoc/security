import mongoose from "mongoose";

const examKeyEnvelopeSchema = new mongoose.Schema({
    examId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Exam",
        unique: true
    },

    teacherKeyEncrypted: Buffer,
    principalKeyEncrypted: Buffer,
});

const examKeyEnvelope = mongoose.model("examKeyEnvelope", examKeyEnvelopeSchema);

export default examKeyEnvelope;