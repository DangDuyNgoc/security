import AuditLog from "../model/auditLogModel.js";

class AuditController {
    /**
     * Get Audit Logs with Pagination & Filtering
     * GET /api/audit
     */
    async getLogs(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            const skip = (page - 1) * limit;

            const { action, status, startDate, endDate, userId } = req.query;

            // Build query
            const query = {};
            if (action) query.action = action;
            if (status) query.status = status;
            if (userId) query.modifyBy = userId;

            if (startDate || endDate) {
                query.modifyDate = {};
                if (startDate) query.modifyDate.$gte = new Date(startDate);
                if (endDate) query.modifyDate.$lte = new Date(endDate);
            }

            // Fetch logs
            const logs = await AuditLog.find(query)
                .populate("modifyBy", "fullName email") // Get user details
                .sort({ modifyDate: -1 })
                .skip(skip)
                .limit(limit);

            const total = await AuditLog.countDocuments(query);

            res.json({
                success: true,
                data: logs,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit)
                }
            });

        } catch (error) {
            console.error("Get Logs Error:", error);
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default new AuditController();
