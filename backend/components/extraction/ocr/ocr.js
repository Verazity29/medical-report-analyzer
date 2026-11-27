import { createWorker } from "tesseract.js";
import fs from "fs/promises";
import os from "os";
import path from "path";

import { convertPdfToImages } from "./pdf-to-image.js";

// Run Tesseract OCR on an uploaded file (PDF pages or image) and return text.
async function performOCR(file) {
    const tempDir = await fs.mkdtemp(
        path.join(os.tmpdir(), "medical-ocr-")
    );

    let worker;

    try {
        let imagePaths = [];

        // PDFs are converted to images first; images are written directly.
        if (file.mimetype === "application/pdf") {
            imagePaths = await convertPdfToImages(
                file.buffer,
                tempDir
            );
        } else {
            const imagePath = path.join(
                tempDir,
                `input.${file.mimetype === "image/png" ? "png" : "jpg"}`
            );

            await fs.writeFile(imagePath, file.buffer);

            imagePaths = [imagePath];
        }

        worker = await createWorker("eng");

        const pages = [];

        // Recognize text on each page/image.
        for (let i = 0; i < imagePaths.length; i++) {
            const result = await worker.recognize(imagePaths[i]);

            pages.push({
                page: i + 1,
                text: result.data.text.trim(),
                confidence: result.data.confidence
            });
        }

        const fullText = pages
            .map(page => page.text)
            .join("\n\n");

        if (!fullText.trim()) {
            throw new Error(
                "No readable text found. Please upload a clearer document."
            );
        }

        return {
            totalPages: pages.length,
            fullText,
            pages
        };

    } finally {
        // Always stop the worker and clean up the temp directory.
        if (worker) {
            await worker.terminate();
        }

        await fs.rm(tempDir, {
            recursive: true,
            force: true
        });
    }
}

export { performOCR };