import AuditLog from "../model/auditLogModel.js";

class AuditService {
    /**
     * Simple log: Who did what?
     */
    async logAction({ action, modifyBy, description }) {
        try {
            await AuditLog.create({
                action,        // Action
                modifyBy,      // Who performed it
                description,   // Details (Which file / Object)
                modifyDate: new Date()
            });
        } catch (error) {
            console.error("Log error:", error);
        }
    }
}

export default new AuditService();
