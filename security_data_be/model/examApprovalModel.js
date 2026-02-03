import mongoose from "mongoose";

const examApprovalSchema = new mongoose.Schema({
    examId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "exam",
        unique: true,
        required: true
    },

    teacherApproved: {
        type: Boolean,
        default: false
    },

    principalApproved: {
        type: Boolean,
        default: false
    },

    teacherApprovedAt: Date,
    principalApprovedAt: Date
}, { timestamps: true });

const examApprovalModel = mongoose.model("examApproval", examApprovalSchema);

export default examApprovalModel;