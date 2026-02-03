import jwt from "jsonwebtoken";
import { resolvePermissionsFromRoles } from "../config/rolePermissions.js";
import userModel from "../model/userModel.js";

export const isAuthenticated = async (req, res, next) => {
    try {
        const accessToken = req.cookies?.accessToken;
     
        if (!accessToken) {
            return res.status(401).json({
                success: false,
                message: "Please login to access this resource"
            });
        }

        const decoded = jwt.verify(
            accessToken,
            process.env.ACCESS_TOKEN_SECRET
        );


        const user = await userModel.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.status !== "active") {
            return res.status(403).json({
                success: false,
                message: `Account is ${user.status}`
            });
        }

        // Resolve permissions from roles
        const permissions = resolvePermissionsFromRoles(user.roles);

        req.user = {
            id: user._id,
            roles: user.roles,
            permissions
        };

        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Access token expired"
            });
        }

        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({
                success: false,
                message: "Invalid access token"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

