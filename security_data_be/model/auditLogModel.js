import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
    {
        action: {
            type: String,
            required: true
        },
        modifyBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user"
        },
        description: {
            type: String
        },
        modifyDate: {
            type: Date,
            default: Date.now
        }
    }
);

export default mongoose.model("AuditLog", auditLogSchema);
