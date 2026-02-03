import * as documentService from "../services/internalDocumentService.js";
import userModel from "../model/userModel.js";
import auditService from "../services/auditService.js";

export const sendDocumentController = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "No file uploaded" });
        }

        const { recipientId, title } = req.body;

        const document = await documentService.sendDocument({
            senderId: req.user.id,
            recipientId,
            title,
            filename: req.file.originalname,
            mimetype: req.file.mimetype,
            fileSize: req.file.size,
            fileBuffer: req.file.buffer
        });

        res.status(201).json({ success: true, documentId: document._id });

        await auditService.logAction({
            action: "INTERNAL_DOC_SEND",
            modifyBy: req.user.id,
            description: `Sent internal document '${title}' to recipient ${recipientId}`
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getMyDocumentsController = async (req, res) => {
    try {
        const documents = await documentService.getMyDocuments(req.user.id);
        res.json({ success: true, documents });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const readDocumentController = async (req, res) => {
    try {
        const { docId } = req.params;
        const { passphrase } = req.body;

        if (!passphrase) {
            return res.status(400).json({ success: false, message: "Passphrase required" });
        }

        // Verify ownership
        const doc = await documentService.getDocumentById(docId);
        if (!doc) {
            return res.status(404).json({ success: false, message: "Document not found" });
        }

        const userId = req.user.id.toString();
        if (doc.senderId.toString() !== userId && doc.recipientId.toString() !== userId) {
            await auditService.logAction({
                action: "INTERNAL_DOC_ACCESS_DENIED",
                modifyBy: req.user.id,
                description: `Unauthorized access attempt to document ${docId}`
            });
            return res.status(403).json({ success: false, message: "Access denied" });
        }

        // Get user's encrypted private key
        const user = await userModel.findById(req.user.id);
        if (!user || !user.privateKeyEncrypted) {
            return res.status(400).json({ success: false, message: "User key not found" });
        }

        // Decrypt document using passphrase
        const decrypted = await documentService.readDocument(
            docId,
            passphrase,
            user.privateKeyEncrypted,
            req.user.id
        );

        // Return decrypted data
        res.json({
            success: true,
            document: {
                buffer: decrypted.buffer.toString('base64'),
                filename: decrypted.filename,
                mimetype: decrypted.mimetype
            }
        });

        await auditService.logAction({
            action: "INTERNAL_DOC_READ",
            modifyBy: req.user.id,
            description: `Decrypted and read internal document ${docId}`
        });

    } catch (error) {
        console.error("Document read error:", error);

        let statusCode = 500;
        let message = error.message;

        if (error.message.includes('passphrase') || error.message.includes('Authentication tag')) {
            statusCode = 401;
            message = 'Invalid passphrase or corrupted key data';

            await auditService.logAction({
                action: "INTERNAL_DOC_DECRYPT_FAIL",
                modifyBy: req.user.id,
                description: `Failed to decrypt internal document ${docId}. Invalid passphrase.`
            });
        } else if (error.message.includes('not found')) {
            statusCode = 404;
        } else if (error.message.includes('require')) {
            statusCode = 400;
        }

        res.status(statusCode).json({ success: false, message });
    }
};
