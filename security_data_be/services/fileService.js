import fs from "fs";
import path from "path";
import archiver from "archiver";

/**
 * FileService
 * Responsible for File I/O operations and Zip compression.
 * Follows SRP: Separates file handling logic from encryption logic.
 */
class FileService {
    /**
     * Creates a Zip stream from multiple files.
     * @param {Array<Object>} files - Array of multer file objects
     * @param {String} outputPath - Path to save the zip file
     * @param {Array<String>|String} [filePaths] - Optional array of relative paths (folder structure)
     * @returns {Promise<void>}
     */
    async createZipFromFiles(files, outputPath, filePaths = []) {
        return new Promise((resolve, reject) => {
            const output = fs.createWriteStream(outputPath);
            const archive = archiver("zip", {
                zlib: { level: 9 }, // Maximum compression
            });

            output.on("close", () => {
                // console.log(`Zip created: ${archive.pointer()} total bytes`);
                resolve();
            });

            archive.on("error", (err) => {
                reject(err);
            });

            archive.pipe(output);

            // Normalize filePaths to an array if it's a single string or undefined
            let pathsArray = [];
            if (Array.isArray(filePaths)) {
                pathsArray = filePaths;
            } else if (typeof filePaths === 'string') {
                pathsArray = [filePaths];
            }

            files.forEach((file, index) => {
                // Use the provided relative path if available, otherwise fallback to originalname
                // Ensure we handle the case where filePaths might be shorter than files (though shouldn't happen with correct frontend)
                const entryName = (pathsArray.length > index) ? pathsArray[index] : file.originalname;

                // Append file from stream
                archive.file(file.path, { name: entryName });
            });

            archive.finalize();
        });
    }

    /**
     * Clean up temporary files
     * @param {Array<String>} filePaths - Array of file paths to delete
     */
    cleanupFiles(filePaths) {
        filePaths.forEach((filePath) => {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        });
    }
}

export default new FileService();
