import express from "express";
import encryptionController from "../controllers/encryptionController.js";
import { upload } from "../middlewares/uploadMiddleware.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { requirePermission } from "../middlewares/rbac.js";

const router = express.Router();

// Apply authentication to all encryption routes
router.use(isAuthenticated);

router.post(
    "/file",
    requirePermission("CRYPTO_ENCRYPT"),
    upload.single("file"),
    encryptionController.encryptFile
);

router.post(
    "/batch",
    requirePermission("CRYPTO_ENCRYPT"),
    upload.array("files"),
    encryptionController.encryptBatch
);

router.post(
    "/decrypt-file/:id",
    requirePermission("CRYPTO_DECRYPT"),
    encryptionController.decryptFile
);

router.post(
    "/text/encrypt",
    requirePermission("CRYPTO_ENCRYPT"),
    encryptionController.encryptText
);

router.post(
    "/text/decrypt",
    requirePermission("CRYPTO_DECRYPT"),
    encryptionController.decryptText
);

export default router;
