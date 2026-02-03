import express from "express";
import {
    deleteUserController,
    getAllUsersController,
    getOneUserController,
    lockUserController,
    updateUserController,
    updateUserRoleController,
    getPrivateKeyController
} from "../controllers/userController.js";

import {
    isAuthenticated
} from "../middlewares/authMiddleware.js";

import {
    requirePermission,
    requireRole
} from "../middlewares/rbac.js";

const userRoute = express.Router();

/**
 * get all users route
 */
userRoute.get(
    "/get-all-users",
    isAuthenticated,
    requirePermission("USER_READ"),
    getAllUsersController
);

/**
 * get user by id route
 */
userRoute.get(
    "/get-user/:id",
    isAuthenticated,
    requirePermission("USER_READ"),
    getOneUserController
);

/**
 * update user route
 */
userRoute.put(
    "/update-user/:id",
    isAuthenticated,
    requireRole("admin"),
    updateUserController
);

/**
 * Only ADMIN can delete user
 */
userRoute.delete(
    "/delete-user/:id",
    isAuthenticated,
    requireRole("admin"),
    deleteUserController
);

/**
 * Only ADMIN can lock user
 */
userRoute.put(
    "/lock-user/:id",
    isAuthenticated,
    requireRole("admin"),
    requirePermission("USER_LOCK"),
    lockUserController
);

/**
 * Only ADMIN can update user role
 */
userRoute.put(
    "/update-user-role/:id",
    isAuthenticated,
    requireRole("admin"),
    requirePermission("USER_UPDATE_ROLE"),
    updateUserRoleController
);

/**
 *  private key 
 */
userRoute.get(
    "/private-key",
    isAuthenticated,
    getPrivateKeyController
);

export default userRoute;

