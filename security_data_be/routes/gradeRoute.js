import express from "express";
import {
    addGradeController,
    getStudentGradesController,
    uploadGradeReportController,
    getAllReportsController,
    downloadGradeReportController,
    getAllGradesController
} from "../controllers/gradeController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { requirePermission } from "../middlewares/rbac.js";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

const gradeRoute = express.Router();

/**
 * Add grades route
 */
gradeRoute.post(
    "/add-grade",
    isAuthenticated,
    requirePermission("CRYPTO_ENCRYPT"),
    addGradeController
);

/**
 * Get all grades route
 */
gradeRoute.get(
    "/all",
    isAuthenticated,
    requirePermission("UPLOAD_GRADE_REPORT"),
    getAllGradesController
);

/**
 * Get student grades route
 */
gradeRoute.get(
    "/:studentId",
    isAuthenticated,
    requirePermission("USER_READ"),
    getStudentGradesController
);

/**
 * Upload grade report route
 */
gradeRoute.post(
    "/reports",
    isAuthenticated,
    requirePermission("CRYPTO_ENCRYPT"),
    upload.single("file"),
    uploadGradeReportController
);

/**
 * Get all reports route
 */
gradeRoute.get(
    "/reports/list",
    isAuthenticated,
    requirePermission("UPLOAD_GRADE_REPORT"),
    getAllReportsController
);

/**
 * Download grade report route
 */
gradeRoute.get(
    "/reports/download/:reportId",
    isAuthenticated,
    requirePermission("USER_READ"),
    downloadGradeReportController
);

export default gradeRoute;
