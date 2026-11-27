import { performOCR } from "./ocr/ocr.js";
import { extractDigitalPDF } from "./digital/pdf-parser.js";
import { validateFileSignature } from "../../utils/file-validator.js";

// Controller: extract text from a PDF (digital first, OCR fallback) or image.
async function extractOCR(req, res, next) {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a medical report"
            });
        }

        validateFileSignature(req.file);

        let result;
        let extractionMethod;

        // Prefer fast digital text extraction for PDFs; fall back to OCR.
        if (req.file.mimetype === "application/pdf") {
            const digitalResult = await extractDigitalPDF(
                req.file.buffer
            );

            if (digitalResult.fullText.length > 0) {
                result = digitalResult;
                extractionMethod = "PDF Text Extraction";
            } else {
                result = await performOCR(req.file);
                extractionMethod = "Tesseract OCR";
            }
        } else {
            result = await performOCR(req.file);
            extractionMethod = "Tesseract OCR";
        }

        return res.status(200).json({
            success: true,
            message: "Document extraction completed successfully",
            data: {
                fileName: req.file.originalname,
                fileType: req.file.mimetype,
                extractionMethod,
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