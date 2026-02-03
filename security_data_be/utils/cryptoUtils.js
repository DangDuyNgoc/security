import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16; // AES block size
const SALT_LENGTH = 64;
const TAG_LENGTH = 16;

/**
 * Generate a new RSA key pair
 */
export const generateKeyPair = async () => {
    return new Promise((resolve, reject) => {
        crypto.generateKeyPair('rsa', {
            modulusLength: 2048,
            publicKeyEncoding: {
                type: 'spki',
                format: 'pem'
            },
            privateKeyEncoding: {
                type: 'pkcs8',
                format: 'pem'
            }
        }, (err, publicKey, privateKey) => {
            if (err) reject(err);
            else resolve({ publicKey, privateKey });
        });
    });
};

/**
 * Encrypt data using AES-256-GCM
 */
export const encryptData = (data, secretKey) => {

    if (!data) {
        throw new Error("Data is required");
    }

    if (!secretKey) {
        throw new Error("Secret key is required");
    }
    // Ensure secretKey is Buffer
    const key = Buffer.from(secretKey, 'hex');
    const iv = crypto.randomBytes(IV_LENGTH);

    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    let encrypted = cipher.update(data, typeof data === 'string' ? 'utf8' : undefined);
    encrypted = Buffer.concat([encrypted, cipher.final()]);

    return {
        encryptedData: encrypted,
        iv: iv,
        authTag: cipher.getAuthTag()
    };
};

/**
 * Decrypt data using AES-256-GCM
 */
export const decryptData = (encryptedData, secretKey, iv, authTag) => {
    if (!encryptedData || !secretKey || !iv || !authTag) {
        throw new Error("Decryption requires: encryptedData, secretKey, iv, and authTag");
    }

    try {
        const key = Buffer.isBuffer(secretKey) ? secretKey : Buffer.from(secretKey, 'hex');

        if (key.length !== 32) {
            throw new Error(`Invalid key length: expected 32 bytes, got ${key.length}`);
        }

        const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
        decipher.setAuthTag(authTag);

        let decrypted = decipher.update(encryptedData);
        decrypted = Buffer.concat([decrypted, decipher.final()]);

        return decrypted;
    } catch (err) {
        if (err.message.includes("Unsupported state or unable to authenticate data")) {
            throw new Error("Decryption failed: Authentication tag mismatch. This usually means the passphrase is incorrect or the data is corrupted.");
        }
        throw new Error(`Decryption error: ${err.message}`);
    }
};

/**
 * Encrypt data with Public Key (RSA)
 */
export const rsaPublicEncrypt = (data, publicKeyPem) => {
    const buffer = typeof data === 'string' ? Buffer.from(data) : data;
    return crypto.publicEncrypt({
        key: publicKeyPem,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
    }, buffer);
};

/**
 * Decrypt data with Private Key (RSA)
 */
export const rsaPrivateDecrypt = (encryptedData, privateKeyPem) => {
    return crypto.privateDecrypt({
        key: privateKeyPem,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
    }, encryptedData);
};
import argon2 from 'argon2';

/**
 * Derive encryption key from passphrase using Argon2
 */
export const deriveKeyFromPassphrase = async (passphrase, salt) => {
    if (!passphrase) {
        throw new Error("Passphrase is required");
    }

    const hash = await argon2.hash(passphrase, {
        salt: salt,
        timeCost: 2,
        memoryCost: 65536,
        parallelism: 1,
        hashLength: 32,
        raw: true
    });

    return hash.toString('hex');
};

/**
 * Encrypt private key with passphrase-derived key
 */
export const encryptPrivateKeyWithPassphrase = async (privateKeyPem, passphrase) => {
    const salt = crypto.randomBytes(32);
    const derivedKeyHex = await deriveKeyFromPassphrase(passphrase, salt);
    const { encryptedData, iv, authTag } = encryptData(privateKeyPem, derivedKeyHex);

    const packedBuffer = Buffer.concat([iv, authTag, salt, encryptedData]);
    return { packedBuffer, salt };
};

/**
 * Decrypt private key using passphrase
 */
export const decryptPrivateKeyWithPassphrase = async (packedBuffer, passphrase) => {
    if (!passphrase) {
        throw new Error("Passphrase is required for decryption");
    }

    if (!packedBuffer) {
        throw new Error("Encrypted private key data is required");
    }

    // Convert to Buffer if needed
    const buffer = Buffer.isBuffer(packedBuffer) ? packedBuffer : Buffer.from(packedBuffer.buffer || packedBuffer);

    if (buffer.length < 64) {
        throw new Error(`Invalid encrypted key data: expected minimum 64 bytes, got ${buffer.length}`);
    }

    const iv = buffer.subarray(0, 16);
    const authTag = buffer.subarray(16, 32);
    const salt = buffer.subarray(32, 64);
    const encryptedData = buffer.subarray(64);

    // First try Argon2-derived key
    try {
        const derivedKeyHex = await deriveKeyFromPassphrase(passphrase, salt);
        return decryptData(encryptedData, derivedKeyHex, iv, authTag).toString("utf8");
    } catch (err1) {
        console.error("Argon2 decryption failed:", err1.message);

        try {
            const shaKey = crypto.createHash('sha256').update(passphrase).digest('hex');
            return decryptData(encryptedData, shaKey, iv, authTag).toString('utf8');
        } catch (err2) {
            console.error("SHA256 decryption failed:", err2.message);
            throw new Error("Failed to decrypt private key: Invalid passphrase or corrupted key data");
        }
    }
};

/** Decrypt private key using system KEY_SECRET
 */
export const decryptPrivateKey = (packedBuffer) => {
    const secret = process.env.KEY_SECRET;
    if (!secret) {
        throw new Error("System configuration error: KEY_SECRET missing");
    }
    if (!packedBuffer || packedBuffer.length < 64) {
        throw new Error("Invalid or missing encrypted key data (min 64 bytes)");
    }

    const iv = packedBuffer.subarray(0, 16);
    const authTag = packedBuffer.subarray(16, 32);
    const encryptedData = packedBuffer.subarray(64); 

    const secretKey = Buffer.from(secret, 'hex');

    return decryptData(encryptedData, secretKey, iv, authTag).toString("utf8");
};