// Verify the file's magic bytes match its declared MIME type (anti-spoofing).
function validateFileSignature(file) {
    const signatures = {
        "application/pdf": Buffer.from("%PDF-"),
        "image/jpeg": Buffer.from([0xFF, 0xD8, 0xFF]),
        "image/png": Buffer.from([
            0x89, 0x50, 0x4E, 0x47,
            0x0D, 0x0A, 0x1A, 0x0A
        ])
    };

    const signature = signatures[file.mimetype];

    if (!signature) {
        throw new Error("Unsupported file format");
    }

    if (!file.buffer.subarray(0, signature.length).equals(signature)) {
        throw new Error("File content does not match its declared format");
    }

    return true;
}

export { validateFileSignature };