import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";

// Absolute path to the uploads directory.
const uploadDir = fileURLToPath(
    new URL("../../uploads/", import.meta.url)
);

const extensions = {
    "application/pdf": ".pdf",
    "image/jpeg": ".jpg",
    "image/png": ".png"
};

// Persist the uploaded file to disk under a unique name; return its paths.
async function storeFile(file) {
    await fs.mkdir(uploadDir, { recursive: true });

    const extension = extensions[file.mimetype];

    if (!extension) {
        throw new Error("Unsupported file type");
    }

    const fileName = `${randomUUID()}${extension}`;
    const absolutePath = path.join(uploadDir, fileName);

    await fs.writeFile(absolutePath, file.buffer, {
        flag: "wx"
    });

    return {
        fileName: file.originalname,
        filePath: path.join("uploads", fileName),
        absolutePath
    };
}

// Delete a stored file from disk (used to roll back on failure).
async function deleteFile(filePath) {
    await fs.rm(filePath, { force: true });
}

export { storeFile, deleteFile };