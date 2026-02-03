import express from "express";
import {
    sendDocumentController,
    getMyDocumentsController,
    readDocumentController
} from "../controllers/documentController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { requirePermission } from "../middlewares/rbac.js";
import multer from "multer";

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }
});

const documentRoute = express.Router();

documentRoute.get("/get-all-documents", isAuthenticated, getMyDocumentsController);
documentRoute.post("/send", isAuthenticated, requirePermission("CRYPTO_ENCRYPT"), upload.single("file"), sendDocumentController);
documentRoute.post("/read-document/:docId", isAuthenticated, readDocumentController);

export default documentRoute;
