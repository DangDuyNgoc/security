import express from "express";
import multer from "multer";
import {
    generateKeysController,
    revokeKeysController,
    restoreKeysController,
    getKeysController,
    backupUserKeyController
} from "../controllers/keyController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { requirePermission } from "../middlewares/rbac.js";

const keyRoute = express.Router();
const upload = multer(); 

// get keys
keyRoute.get(
    "/get-keys",
    isAuthenticated,
    getKeysController
);

// Generate Keys 
keyRoute.post(
    "/generate",
    isAuthenticated,
    // requirePermission("CRYPTO_SIGN"),
    generateKeysController
);

keyRoute.post(
    "/revoke",
    isAuthenticated,
    revokeKeysController
);

keyRoute.get(
    "/backup/:userId",
    isAuthenticated,
    backupUserKeyController
);

keyRoute.post(
    "/restore",
    isAuthenticated,
    upload.single('file'),
    restoreKeysController
);

export default keyRoute;
