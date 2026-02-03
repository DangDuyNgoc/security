export const requirePermission = (permission) => {
    return (req, res, next) => {
        if (!req.user.permissions.includes(permission)) {
            return res.status(403).json({
                success: false,
                message: "Permission denied"
            });
        }
        next();
    };
};

export const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.user.roles.includes(role)) {
            return res.status(403).json({
                success: false,
                message: "Role access denied"
            });
        }
        next();
    };
};
