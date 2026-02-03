import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    emailVerified: {
        type: Boolean,
        default: false
    },
    password: {
        type: String
    },
    roles: [{
        type: String,
        enum: [
            'admin',
            'teacher',
            "principal",
            "student",
            "department",
            "unit",
            "division"
        ],
    }],
    phone: {
        type: String,
        default: null,
    },

    // Cryptographic keys
    publicKeyPem: {
        type: String
    },

    // PEM public key
    privateKeyEncrypted: {
        type: Buffer
    },

    // encrypted private key blob
    privateKeyMeta: {
        encAlg: String,
        kdf: String,
        kdfSalt: String,
        createdAt: Date
    },
    permissions: [{
        type: String,
        enum: [
            'USER_READ',
            'USER_LOCK',
            'USER_UPDATE_ROLE',
            'CRYPTO_ENCRYPT',
            'CRYPTO_DECRYPT',
            'CRYPTO_SIGN',
            'SYSTEM_CONFIG_UPDATE'
        ]
    }],
    status: {
        type: String,
        enum: ['active', 'locked', 'disabled'],
        default: 'active'
    }
}, { timestamps: true });

const userModel = mongoose.model("user", UserSchema);

export default userModel;