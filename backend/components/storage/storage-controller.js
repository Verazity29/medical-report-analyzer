import { performOCR } from "../extraction/ocr/ocr.js";
import { extractDigitalPDF } from "../extraction/digital/pdf-parser.js";

import { validateFileSignature } from "../../utils/file-validator.js";
import { storeFile, deleteFile } from "./file-storage.js";
import { createReport } from "./report-service.js";

// Controller: validate + extract text, store the file, and save the report.
async function uploadReport(req, res, next) {
    let storedFile;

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

        // Prefer digital PDF text extraction; fall back to OCR when empty.
        if (req.file.mimetype === "application/pdf") {
            const pdfResult = await extractDigitalPDF(req.file.buffer);

            if (pdfResult.fullText?.trim()) {
                result = pdfResult;
                extractionMethod = "PDF Text Extraction";
            } else {
                result = await performOCR(req.file);
                extractionMethod = "Tesseract OCR";
            }
        } else {
            result = await performOCR(req.file);
            extractionMethod = "Tesseract OCR";
        }

        // Store original file
        storedFile = await storeFile(req.file);

        // Save extracted data in PostgreSQL
        const report = await createReport({
            fileName: storedFile.fileName,
            fileType: req.file.mimetype,
            filePath: storedFile.filePath,
            extractionMethod,
            extractedText: result.fullText,
            totalPages: result.totalPages
        });

        return res.status(201).json({
            success: true,
            message: "Medical report uploaded and stored successfully",
            data: {
                reportId: report.id,
                fileName: report.fileName,
                extractionMethod: report.extractionMethod,
                totalPages: report.totalPages,
                extractedText: report.extractedText,
                createdAt: report.createdAt
            }
        });

    } catch (error) {
        // Remove stored file if database persistence fails
        if (storedFile) {
            await deleteFile(storedFile.absolutePath);
        }

        next(error);
    }
}

export { uploadReport };