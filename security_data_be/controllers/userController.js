import * as userService from "../services/userService.js";
import userModel from "../model/userModel.js";
import auditService from "../services/auditService.js";

export const getOneUserController = async (req, res) => {
    try {
        const user = await userService.getUserById(req.params.id);
        if (!user) throw new Error("User not found");

        res.json({ success: true, user });
    } catch (err) {
        res.status(404).json({ success: false, message: err.message });
    }
};

export const getAllUsersController = async (req, res) => {
    const users = await userService.getAllUsers();
    res.json({ success: true, users });
};

export const updateUserController = async (req, res) => {
    const user = await userService.updateUser(req.params.id, req.body);

    await auditService.logAction({
        action: "USER_UPDATE",
        modifyBy: req.user ? req.user.id : null,
        description: `Updated profile for user ${user.fullName}`
    });

    res.json({ success: true, user });
};

export const deleteUserController = async (req, res) => {
    await userService.deleteUser(req.params.id);

    await auditService.logAction({
        action: "USER_DELETE",
        modifyBy: req.user ? req.user.id : null,
        description: `Deleted user ${req.params.id}`
    });

    res.json({ success: true, message: "User deleted" });
};

export const lockUserController = async (req, res) => {
    try {
        const user = await userService.toggleUserLock(req.params.id);

        await auditService.logAction({
            action: "USER_LOCK_CHANGE",
            modifyBy: req.user ? req.user.id : null,
            description: `Changed lock status to ${user.status} for user ${user.fullName}`
        });

        res.json({
            success: true,
            status: user.status
        });
    } catch (err) {
        res.status(404).json({
            success: false,
            message: err.message
        });
    }
};

export const updateUserRoleController = async (req, res) => {
    try {
        const { roles } = req.body;
        const user = await userService.updateUserRoles(req.params.id, roles);

        await auditService.logAction({
            action: "USER_ROLE_UPDATE",
            modifyBy: req.user ? req.user.id : null,
            description: `Updated roles for user ${user.fullName}: ${roles.join(', ')}`
        });

        res.json({
            success: true,
            roles: user.roles
        });
    } catch (err) {
        res.status(404).json({
            success: false,
            message: err.message
        });
    }
};

export const getPrivateKeyController = async (req, res) => {
    try {
        const user = await userModel.findById(req.user.id).select('privateKeyEncrypted');
        if (!user || !user.privateKeyEncrypted) {
            return res.status(404).json({ success: false, message: "Private key not found" });
        }

        await auditService.logAction({
            action: "PRIVATE_KEY_ACCESS",
            modifyBy: req.user.id,
            description: `Accessed encrypted private key`
        });

        res.json({
            success: true,
            privateKeyEncrypted: user.privateKeyEncrypted.toString('base64')
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

