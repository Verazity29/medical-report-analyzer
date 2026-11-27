import multer from "multer";

// Multer config: store files in memory, limit size, and filter by MIME type.
const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 10 * 1024 * 1024
    },

    // Reject any file whose MIME type is not PDF/JPG/PNG.
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png"
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return cb(new Error("Unsupported file type"));
        }

        cb(null, true);
    }
});

export default upload;