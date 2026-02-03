import express from "express";
import {
    registerController,
    loginController,
    refreshTokenController,
    logoutController
} from "../controllers/authController.js";

import { isAuthenticated } from "../middlewares/authMiddleware.js";

const authRoute = express.Router();

authRoute.post("/register", registerController);
authRoute.post("/login", loginController);
authRoute.post("/refresh-token", refreshTokenController);
authRoute.post("/logout", isAuthenticated, logoutController);

export default authRoute;
