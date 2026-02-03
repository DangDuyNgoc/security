import crypto from "crypto";
import fs from "fs";
import { promisify } from "util";

const scryptAsync = promisify(crypto.scrypt);

/**
 * EncryptionService
 * Responsible for all cryptographic operations.
 * - Algorithm: AES-256-GCM (Authenticated Encryption)
 * - Key Derivation: Scrypt (Resistance against brute-force)
 */
import systemConfigModel from "../model/systemConfigModel.js";

class EncryptionService {
    constructor() {
        this.defaultAlg = "aes-256-gcm";
    }

    async getAlgorithm() {
        try {
            const config = await systemConfigModel.findOne();
            if (config && config.crypto && config.crypto.defaultSymmetricAlg) {
                return config.crypto.defaultSymmetricAlg.toLowerCase();
            }
        } catch (error) {
            console.warn("Could not fetch system config, using default:", error.message);
        }
        return this.defaultAlg;
    }

    /**
     * Derive a 32-byte key from password and salt using Scrypt.
     * @param {String} password 
     * @param {Buffer} salt 
     * @returns {Promise<Buffer>} The derived key
     */
    async _deriveKey(password, salt) {
        // keylen: 32 bytes (256 bits) for AES-256
        return (await scryptAsync(password, salt, 32));
    }

    /**
     * Encrypt a text string.
     * @param {String} text 
     * @param {String} password 
     * @returns {Promise<Object>} { encrypted, salt, iv, authTag }
     */
    async encryptText(text, password) {
        const salt = crypto.randomBytes(16);
        const iv = crypto.randomBytes(12); // standard for GCM
        const key = await this._deriveKey(password, salt);

        const algorithm = await this.getAlgorithm();
        const cipher = crypto.createCipheriv(algorithm, key, iv);

        let encrypted = cipher.update(text, "utf8", "hex");
        encrypted += cipher.final("hex");
        const authTag = cipher.getAuthTag().toString("hex");

        return {
            encrypted,
            salt: salt.toString("hex"),
            iv: iv.toString("hex"),
            authTag,
        };
    }

    /**
     * Decrypt a text string.
     * @param {String} encryptedHex 
     * @param {String} password 
     * @param {String} saltHex 
     * @param {String} ivHex 
     * @param {String} authTagHex 
     * @returns {Promise<String>} Decrypted text
     */
    async decryptText(encryptedHex, password, saltHex, ivHex, authTagHex) {
        const salt = Buffer.from(saltHex, "hex");
        const iv = Buffer.from(ivHex, "hex");
        const authTag = Buffer.from(authTagHex, "hex");
        const key = await this._deriveKey(password, salt);

        const algorithm = await this.getAlgorithm();
        const decipher = crypto.createDecipheriv(algorithm, key, iv);
        decipher.setAuthTag(authTag);

        let decrypted = decipher.update(encryptedHex, "hex", "utf8");
        decrypted += decipher.final("utf8");

        return decrypted;
    }

    /**
     * Encrypt a file (Stream based for memory efficiency).
     * @param {String} inputPath 
     * @param {String} outputPath 
     * @param {String} password 
     * @returns {Promise<Object>} { salt, iv, authTag }
     */
    async encryptStream(inputPath, outputPath, password) {
        return new Promise(async (resolve, reject) => {
            try {
                const salt = crypto.randomBytes(16);
                const iv = crypto.randomBytes(12);
                const key = await this._deriveKey(password, salt);

                const algorithm = await this.getAlgorithm();
                const cipher = crypto.createCipheriv(algorithm, key, iv);

                const input = fs.createReadStream(inputPath);
                const output = fs.createWriteStream(outputPath);

                input.pipe(cipher).pipe(output);

                output.on("finish", () => {
                    resolve({
                        salt: salt.toString("hex"),
                        iv: iv.toString("hex"),
                        authTag: cipher.getAuthTag().toString("hex"),
                    });
                });

                input.on("error", reject);
                output.on("error", reject);
            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Decrypt a file (Stream based).
     * @param {String} inputPath 
     * @param {String} outputPath s
     * @param {String} password 
     * @param {Object} metadata { salt, iv, authTag }
     * @returns {Promise<void>}
     */
    async decryptStream(inputPath, outputPath, password, metadata) {
        return new Promise(async (resolve, reject) => {
            try {
                const salt = Buffer.from(metadata.salt, "hex");
                const iv = Buffer.from(metadata.iv, "hex");
                const authTag = Buffer.from(metadata.authTag, "hex");
                const key = await this._deriveKey(password, salt);

                const algorithm = await this.getAlgorithm();
                const decipher = crypto.createDecipheriv(algorithm, key, iv);
                decipher.setAuthTag(authTag);

                const input = fs.createReadStream(inputPath);
                const output = fs.createWriteStream(outputPath);

                input.pipe(decipher).pipe(output);

                output.on("finish", resolve);

                input.on("error", reject);
                output.on("error", reject);
                decipher.on("error", (err) => {
                    // GCM Auth Tag verification fail will trigger here
                    reject(new Error("Decryption failed. Wrong password or file corrupted."));
                });
            } catch (error) {
                reject(error);
            }
        });
    }
    /**
     * Calculate SHA-256 hash of a file.
     * @param {String} filePath 
     * @returns {Promise<String>} Hex hash
     */
    async calculateFileHash(filePath) {
        return new Promise((resolve, reject) => {
            const hash = crypto.createHash("sha256");
            const stream = fs.createReadStream(filePath);
            stream.on("data", (data) => hash.update(data));
            stream.on("end", () => resolve(hash.digest("hex")));
            stream.on("error", reject);
        });
    }
}

export default new EncryptionService();