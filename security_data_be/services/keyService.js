import userModel from "../model/userModel.js";
import { generateKeyPair, encryptPrivateKeyWithPassphrase } from "../utils/cryptoUtils.js";

// Generate new keys for a user
export const generateUserKeys = async (userId, adminId, passphrase) => {
    const user = await userModel.findById(userId).select('+password');
    if (!user) throw new Error("User not found");

    // Use provided passphrase
    if (!passphrase) {
        throw new Error("Passphrase is required to generate keys for other users");
    }

    // Generate RSA Key Pair
    const { publicKey, privateKey } = await generateKeyPair();

    // Encrypt Private Key with passphrase
    const { packedBuffer, salt } = await encryptPrivateKeyWithPassphrase(privateKey, passphrase);

    // Save to DB
    user.publicKeyPem = publicKey;
    user.privateKeyEncrypted = packedBuffer;

    user.privateKeyMeta = {
        encAlg: "AES-256-GCM",
        kdf: "Argon2",
        kdfSalt: salt.toString("base64"),
        createdAt: new Date()
    };

    await user.save();

    return { publicKey };
};

// Revoke/Delete keys
export const revokeUserKeys = async (userId) => {
    const user = await userModel.findById(userId);
    if (!user) throw new Error("User not found");

    user.publicKeyPem = undefined;
    user.privateKeyEncrypted = undefined;
    user.privateKeyMeta = undefined;

    await user.save();
    return true;
};

// Export keys for backup
export const exportUserKeys = async ({ actorUser, targetUserId }) => {
    const user = await userModel.findById(targetUserId)
        .select("email publicKeyPem privateKeyEncrypted privateKeyMeta");

    if (!user) throw new Error("User not found");
    if (!user.privateKeyEncrypted) {
        throw new Error("No keys found for this user");
    }

    return {
        userId: targetUserId,
        email: user.email,
        keys: {
            publicKeyPem: user.publicKeyPem,
            privateKeyEncrypted: user.privateKeyEncrypted.toString("base64"),
            privateKeyMeta: user.privateKeyMeta,
        },
        exportedAt: new Date().toISOString(),
        version: 1,
    };
};

// Import keys from backup
export const importUserKeys = async (userId, backupData) => {
    const user = await userModel.findById(userId);
    if (!user) throw new Error("User not found");

    // Verify backup integrity (basic check)
    if (!backupData.keys || !backupData.keys.privateKeyEncrypted || !backupData.keys.publicKeyPem) {
        throw new Error("Invalid backup format");
    }

    user.publicKeyPem = backupData.keys.publicKeyPem;
    user.privateKeyEncrypted = Buffer.from(backupData.keys.privateKeyEncrypted, 'base64');
    user.privateKeyMeta = backupData.keys.privateKeyMeta;

    await user.save();
    return true;
};

// get keys
export const getUserKeys = async (actorUser) => {
    let users;

    if (actorUser.roles.includes("admin")) {
        users = await userModel.find().select(
            "fullName email roles publicKeyPem privateKeyMeta status"
        );
    } else {
        users = await userModel.find({ _id: actorUser.id }).select(
            "fullName email roles publicKeyPem privateKeyMeta status"
        );
    }

    return users.map(u => ({
        userId: u._id,
        fullName: u.fullName,
        email: u.email,
        roles: u.roles,

        hasKey: !!u.publicKeyPem,
        keyType: "RSA-4096",

        encAlg: u.privateKeyMeta?.encAlg || null,
        kdf: u.privateKeyMeta?.kdf || null,
        createdAt: u.privateKeyMeta?.createdAt || null,

        status: u.publicKeyPem ? "Active" : "Revoked",
        accountStatus: u.status
    }));
};

