import crypto from "crypto";
import documentModel from "../model/internalDocumentModel.js";
import userModel from "../model/userModel.js";
import { encryptData, decryptData, rsaPublicEncrypt, rsaPrivateDecrypt, decryptPrivateKeyWithPassphrase } from "../utils/cryptoUtils.js";

const AES_KEY_LENGTH = 32;

export const sendDocument = async ({ senderId, recipientId, title, filename, mimetype, fileSize, fileBuffer }) => {
    const recipient = await userModel.findById(recipientId);
    if (!recipient || !recipient.publicKeyPem) {
        throw new Error("Recipient does not have a public key setup");
    }

    const sender = await userModel.findById(senderId);
    if (!sender || !sender.publicKeyPem) {
        throw new Error("Sender does not have a public key setup");
    }

    // Generate random AES key for this document
    const fileKey = crypto.randomBytes(AES_KEY_LENGTH);

    // Encrypt file content with AES
    const { encryptedData, iv, authTag } = encryptData(fileBuffer, fileKey.toString("hex"));

    // Encrypt the FileKey with Recipient's Public Key (RSA)
    const encryptedFileKeyForRecipient = rsaPublicEncrypt(fileKey, recipient.publicKeyPem);

    // Also encrypt the FileKey with Sender's Public Key 
    const encryptedFileKeyForSender = rsaPublicEncrypt(fileKey, sender.publicKeyPem);

    const document = await documentModel.create({
        senderId,
        recipientId,
        title,
        filename,
        mimetype,
        fileSize,
        encryptedContent: encryptedData,
        encryptedFileKey: encryptedFileKeyForRecipient,
        encryptedFileKeyForSender: encryptedFileKeyForSender,
        meta: {
            iv,
            authTag
        }
    });

    return document;
};

export const getMyDocuments = async (userId) => {
    // Return list of documents 
    return documentModel.find({
        $or: [{ senderId: userId }, { recipientId: userId }]
    }).populate("senderId recipientId", "fullName email");
};

export const getDocumentById = async (docId) => {
    return documentModel.findById(docId);
};

export const readDocument = async (docId, passphrase, userEncryptedPrivateKey) => {
    const document = await documentModel.findById(docId);
    if (!document) throw new Error("Document not found");

    if (!userEncryptedPrivateKey) {
        throw new Error("User's encrypted private key not found");
    }

    let packedBuffer;
    if (Buffer.isBuffer(userEncryptedPrivateKey)) {
        packedBuffer = userEncryptedPrivateKey;
    } else if (userEncryptedPrivateKey.buffer) {
        packedBuffer = Buffer.from(userEncryptedPrivateKey.buffer);
    } else {
        packedBuffer = Buffer.from(userEncryptedPrivateKey);
    }

    // Decrypt user's private key using passphrase
    const recipientPrivateKey = await decryptPrivateKeyWithPassphrase(
        packedBuffer,
        passphrase
    );

    // Decrypt the FileKey using RSA
    const fileKeyBuffer = rsaPrivateDecrypt(document.encryptedFileKey, recipientPrivateKey);
    const fileKeyHex = fileKeyBuffer.toString("hex");

    //Decrypt the content
    const decryptedContent = decryptData(
        document.encryptedContent,
        fileKeyHex,
        document.meta.iv,
        document.meta.authTag
    );

    return {
        buffer: decryptedContent,
        filename: document.filename,
        mimetype: document.mimetype
    };
};
