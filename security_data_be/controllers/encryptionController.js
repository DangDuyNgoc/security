import path from "path";
import fs from "fs";
import DocumentModel from "../model/documentModel.js";
import encryptionService from "../services/encryptionService.js";
import fileService from "../services/fileService.js";
import auditService from "../services/auditService.js";

const STORAGE_DIR = process.env.STORAGE_DIR || "./storage";
const ENCRYPTED_DIR = path.join(STORAGE_DIR, "encrypted");

if (!fs.existsSync(ENCRYPTED_DIR)) {
    fs.mkdirSync(ENCRYPTED_DIR, { recursive: true });
}

class EncryptionController {
    async encryptFile(req, res) {
        try {
            const file = req.file;
            const { password, title } = req.body;
            const userId = req.user ? req.user.id : null;

            if (!file) return res.status(400).json({ success: false, message: "No file uploaded" });
            if (!password) return res.status(400).json({ success: false, message: "Password required" });

            const zipPath = path.join(STORAGE_DIR, `temp-${Date.now()}.zip`);
            await fileService.createZipFromFiles([file], zipPath);

            const outputFilename = `${Date.now()}-${file.originalname}.zip.enc`;
            const outputPath = path.join(ENCRYPTED_DIR, outputFilename);

            const metadata = await encryptionService.encryptStream(zipPath, outputPath, password);

            const fileHash = await encryptionService.calculateFileHash(outputPath);

            const doc = await DocumentModel.create({
                title: title || file.originalname,
                filename: `${file.originalname}.zip`,
                encryptedPath: outputPath,
                mimeType: "application/zip",
                size: fs.statSync(zipPath).size,
                metadata: metadata,
                owner: userId,
                fileHash: fileHash
            });

            await auditService.logAction({
                action: "ENCRYPT_FILE",
                modifyBy: userId,
                description: `Encrypted file ${file.originalname}`
            });

            fileService.cleanupFiles([file.path, zipPath]);

            res.status(200).json({
                success: true,
                message: "File encrypted successfully",
                data: doc
            });

        } catch (error) {
            console.error("File encryption error:", error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async encryptBatch(req, res) {
        try {
            const files = req.files;
            const { password, title } = req.body;
            const userId = req.user ? req.user.id : null;

            if (!files || files.length === 0) return res.status(400).json({ success: false, message: "No files uploaded" });
            if (!password) return res.status(400).json({ success: false, message: "Password required" });

            const filePaths = req.body.filePaths;

            let zipBaseName = `batch-${Date.now()}`;

            if (filePaths && (Array.isArray(filePaths) ? filePaths.length > 0 : filePaths)) {
                const paths = Array.isArray(filePaths) ? filePaths : [filePaths];
                const firstPath = paths[0];
                const splitPath = firstPath.split('/');

                if (splitPath.length > 1) {
                    const rootDir = splitPath[0];
                    const allStartWithRoot = paths.every(p => p.startsWith(rootDir + '/'));
                    if (allStartWithRoot) {
                        zipBaseName = rootDir;
                    }
                }
            }

            const zipName = `${zipBaseName}.zip`;
            const zipPath = path.join(STORAGE_DIR, `temp-${Date.now()}.zip`);

            await fileService.createZipFromFiles(files, zipPath, filePaths);

            const outputFilename = `${zipName}.enc`;
            const uniqueOutputPath = path.join(ENCRYPTED_DIR, `${Date.now()}-${outputFilename}`);

            const metadata = await encryptionService.encryptStream(zipPath, uniqueOutputPath, password);

            const fileHash = await encryptionService.calculateFileHash(uniqueOutputPath);

            const doc = await DocumentModel.create({
                title: title || zipBaseName,
                filename: zipName,
                encryptedPath: uniqueOutputPath,
                mimeType: "application/zip",
                size: fs.statSync(zipPath).size,
                metadata: metadata,
                owner: userId,
                fileHash: fileHash
            });

            await auditService.logAction({
                action: "ENCRYPT_FOLDER",
                modifyBy: userId,
                description: `Batch encrypted ${files.length} files into ${zipName}`
            });

            const allTempFiles = files.map(f => f.path);
            allTempFiles.push(zipPath);
            fileService.cleanupFiles(allTempFiles);

            res.status(200).json({
                success: true,
                message: "Batch encryption successful",
                data: doc
            });

        } catch (error) {
            console.error("Batch encryption error:", error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async decryptFile(req, res) {
        try {
            const { id } = req.params;
            const { password } = req.body;

            if (!password) return res.status(400).json({ success: false, message: "Password required" });

            const doc = await DocumentModel.findById(id);
            if (!doc) return res.status(404).json({ success: false, message: "Document not found" });

            if (doc.fileHash) {
                const currentHash = await encryptionService.calculateFileHash(doc.encryptedPath);
                if (currentHash !== doc.fileHash) {
                    await auditService.logAction({
                        action: "INTEGRITY_CHECK_FAILURE",
                        modifyBy: req.user ? req.user.id : null,
                        description: `Integrity check failed for file ${doc.filename}`
                    });

                    return res.status(400).json({ success: false, message: "File corrupted or tampered with. Cannot decrypt safely." });
                }
            }

            // Path to decrypted file (temp) - Use path.resolve for absolute path
            const outputFilename = `dec-${Date.now()}-${doc.filename}`;
            const outputPath = path.resolve(STORAGE_DIR, outputFilename);

            // 1. Proceed with decryption
            try {
                await encryptionService.decryptStream(
                    doc.encryptedPath,
                    outputPath,
                    password,
                    doc.metadata // Contains Salt, IV, AuthTag
                );

                // If decryption successful -> Reset failed attempts to 0
                if (doc.decryptionAttempts > 0) {
                    doc.decryptionAttempts = 0;
                    await doc.save();
                }

                await auditService.logAction({
                    action: "DECRYPT_SUCCESS",
                    modifyBy: req.user ? req.user.id : null,
                    description: `Decrypted file ${doc.filename}`
                });

            } catch (decryptError) {
                // Handle decryption error (same as before)
                doc.decryptionAttempts = (doc.decryptionAttempts || 0) + 1;
                await doc.save();

                const isSecurityAlert = doc.decryptionAttempts > 5;
                const actionType = isSecurityAlert ? "EXCESSIVE_DECRYPTION_FAILURES" : "DECRYPT_FAILURE";
                const status = isSecurityAlert ? "DANGER" : "FAILURE";

                await auditService.logAction({
                    action: actionType,
                    modifyBy: req.user ? req.user.id : null,
                    description: `Decryption failed for ${doc.filename}. Attempts: ${doc.decryptionAttempts}`
                });

                throw decryptError;
            }

            // 2. Send decrypted file
            // Filename format: decrypted_files-[timestamp].zip
            const downloadFilename = `decrypted_files-${Date.now()}.zip`;
            res.setHeader('Content-Disposition', `attachment; filename="${downloadFilename}"`);
            res.setHeader('Content-Type', 'application/zip'); // Always zip because input is zip

            res.sendFile(outputPath, (err) => {
                if (err) {
                    console.error("File send error:", err);
                    if (!res.headersSent) res.status(500).send("File download error");
                }
                // Important: Delete temp decrypted file immediately after sending
                fileService.cleanupFiles([outputPath]);
            });

        } catch (error) {
            console.error("Decryption error:", error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async encryptText(req, res) {
        try {
            const { text, password } = req.body;
            if (!text || !password) return res.status(400).json({ success: false, message: "Text and password required" });

            const result = await encryptionService.encryptText(text, password);
            res.json({ success: true, result });

            await auditService.logAction({
                action: "ENCRYPT_TEXT",
                modifyBy: req.user ? req.user.id : null,
                description: "Encrypted a text string"
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async decryptText(req, res) {
        try {
            const { encrypted, password, salt, iv, authTag } = req.body;
            if (!encrypted || !password || !salt || !iv || !authTag) {
                return res.status(400).json({ success: false, message: "Missing decryption parameters" });
            }

            const decrypted = await encryptionService.decryptText(encrypted, password, salt, iv, authTag);
            res.json({ success: true, decrypted });

            await auditService.logAction({
                action: "DECRYPT_TEXT",
                modifyBy: req.user ? req.user.id : null,
                description: "Decrypted a text string"
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default new EncryptionController();
