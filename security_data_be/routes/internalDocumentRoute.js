import express from "express";
import {
    sendDocumentController,
    getMyDocumentsController,
    readDocumentController
} from "../controllers/internalDocumentController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { requirePermission } from "../middlewares/rbac.js";
import multer from "multer";

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }
});

const internalDocumentRoute = express.Router();

internalDocumentRoute.get("/get-all-documents", isAuthenticated, getMyDocumentsController);
internalDocumentRoute.post("/send", isAuthenticated, requirePermission("CRYPTO_ENCRYPT"), upload.single("file"), sendDocumentController);
internalDocumentRoute.post("/read-document/:docId", isAuthenticated, readDocumentController);

export default internalDocumentRoute;
