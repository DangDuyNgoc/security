import * as keyService from "../services/keyService.js";
import auditService from "../services/auditService.js";

export const generateKeysController = async (req, res) => {
    try {
        const { userId, passphrase } = req.body;
        const targetId = userId || req.user.id;

        if (userId && !req.user.roles.includes('admin')) {
            return res.status(403).json({ success: false, message: "Admin access required to generate keys for others" });
        }

        // If targeting another user, passphrase is required
        if (userId && !passphrase) {
            return res.status(400).json({ success: false, message: "Passphrase required to generate keys for other users" });
        }

        const result = await keyService.generateUserKeys(targetId, req.user.id, passphrase);

        await auditService.logAction({
            action: "KEY_GENERATE",
            modifyBy: req.user.id,
            description: `Generated keys for user ${targetId}`
        });

        res.json({ success: true, message: "Keys generated successfully", publicKey: result.publicKey });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const revokeKeysController = async (req, res) => {
    try {
        const { userId } = req.body;
        const targetId = userId || req.user.id;

        if (userId && !req.user.roles.includes('admin')) {
            return res.status(403).json({ success: false, message: "Admin access required to revoke keys for others" });
        }

        await keyService.revokeUserKeys(targetId);

        await auditService.logAction({
            action: "KEY_REVOKE",
            modifyBy: req.user.id,
            description: `Revoked keys for user ${targetId}`
        });

        res.json({ success: true, message: "Keys revoked successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const backupUserKeyController = async (req, res) => {
    try {
        const { userId } = req.params;

        const userKeys = await keyService.exportUserKeys({
            actorUser: req.user,
            targetUserId: userId
        });

        await auditService.logAction({
            action: "KEY_BACKUP",
            modifyBy: req.user.id,
            description: `Exported backup keys for user ${userId}`
        });

        const fileName = `backup-keys-${userId}-${Date.now()}.json`;
        res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
        res.setHeader('Content-Type', 'application/json');
        res.send(JSON.stringify(userKeys, null, 2));
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const restoreKeysController = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "No backup file uploaded" });
        }

        const backupData = JSON.parse(req.file.buffer.toString());

        let targetId = req.user.id;

        if (req.user.roles.includes('admin') && backupData.userId) {
            targetId = backupData.userId;
        } else if (backupData.userId && backupData.userId !== req.user.id) {
            return res.status(403).json({ success: false, message: "Cannot restore keys for another user" });
        }

        await keyService.importUserKeys(targetId, backupData);

        await auditService.logAction({
            action: "KEY_RESTORE",
            modifyBy: req.user.id,
            description: `Restored keys for user ${targetId}`
        });

        res.json({ success: true, message: "Keys restored successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Failed to restore keys: " + error.message });
    }
};

export const getKeysController = async (req, res) => {
    try {
        const keys = await keyService.getUserKeys(req.user);

        res.json({
            success: true,
            keys
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};
