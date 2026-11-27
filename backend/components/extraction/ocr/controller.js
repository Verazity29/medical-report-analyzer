import { performOCR } from "./ocr.js";
import { validateFileSignature } from "../../../utils/file-validator.js";

// Controller: validate the uploaded file and run OCR, returning extracted text.
async function extractOCR(req, res, next) {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a medical report"
            });
        }

        // Validate actual file content
        validateFileSignature(req.file);

        const result = await performOCR(req.file);

        return res.status(200).json({
            success: true,
            message: "OCR completed successfully",
            data: {
                fileName: req.file.originalname,
                fileType: req.file.mimetype,
                extractionMethod: "Tesseract OCR",
                totalPages: result.totalPages,
                fullText: result.fullText,
                pages: result.pages
            }
        });

    } catch (error) {
        next(error);
    }
}

export { extractOCR };