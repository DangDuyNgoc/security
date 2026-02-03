import mongoose from "mongoose";

const SystemConfigSchema = new mongoose.Schema({
    crypto: {
        defaultSymmetricAlg: {
            type: String,
            default: "aes-256-gcm"
        },
        defaultAsymmetricAlg: {
            type: String,
            default: "rsa-4096"
        },
        hashAlg: {
            type: String,
            default: "sha256"
        }
    },
    general: {
        maintenanceMode: {
            type: Boolean,
            default: false
        }
    }
}, { timestamps: true });

const systemConfigModel = mongoose.model("SystemConfig", SystemConfigSchema);

export default systemConfigModel;
