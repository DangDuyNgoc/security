import multer from "multer";
import fs from "fs";

// Ensure temp storage directory exists
const TEMP_DIR = 'storage/temp/';
if (!fs.existsSync(TEMP_DIR)) {
    fs.mkdirSync(TEMP_DIR, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, TEMP_DIR);
    },
    filename: function (req, file, cb) {
        // Fix Vietnamese encoding issue: latin1 -> utf8
        file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf8');
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);

        // Sanitize for storage: replace slashes with hyphens to flatten storage
        const safeFilename = file.originalname.replace(/[\/\\]/g, '-');

        cb(null, uniqueSuffix + '-' + safeFilename);
    }
});

export const upload = multer({ storage: storage });
