import pdfParse from "pdf-parse/lib/pdf-parse.js";

// Extract embedded text from a text-based PDF (no OCR needed).
async function extractDigitalPDF(buffer) {
    const result = await pdfParse(buffer);

    return {
        totalPages: result.numpages,
        fullText: result.text.trim(),
        pages: [],
        extractionMethod: "PDF Text Extraction"
    };
}

export { extractDigitalPDF };