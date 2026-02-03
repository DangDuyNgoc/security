import express from "express";
import {
    createExamController,
    getExamChallengeController,
    openExamController,
    submitExamSignatureController,
    getExamsController
} from "../controllers/examController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { requirePermission, requireRole } from "../middlewares/rbac.js";

const examRoute = express.Router();

/**
 * Get all exams
 */
examRoute.get(
    "/get-all-exams",
    isAuthenticated,
    getExamsController
);

/**create exams route.
 */
examRoute.post(
    "/create",
    isAuthenticated,
    requirePermission("CRYPTO_ENCRYPT"),
    createExamController
);

/**
 * Open exam route
 */
examRoute.post(
    "/open",
    isAuthenticated,
    requirePermission("CRYPTO_DECRYPT"),
    openExamController
);

/**
 * Get exam challenge route
 */
examRoute.get(
    "/:examId/challenge",
    isAuthenticated,
    requirePermission("CRYPTO_SIGN"),
    getExamChallengeController
);

/**
 * Submit signature route
 */
examRoute.post(
    "/submit-signature",
    isAuthenticated,
    requirePermission("CRYPTO_SIGN"),
    submitExamSignatureController
);

export default examRoute;
