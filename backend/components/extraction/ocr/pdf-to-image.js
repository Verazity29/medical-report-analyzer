import { execFile } from "child_process";
import { promisify } from "util";
import fs from "fs/promises";
import path from "path";

const execFileAsync = promisify(execFile);

// Convert a PDF into per-page PNG images using poppler (pdfinfo/pdftoppm).
async function convertPdfToImages(pdfBuffer, outputDir) {
    const pdfPath = path.join(outputDir, "input.pdf");
    const outputPrefix = path.join(outputDir, "page");

    await fs.writeFile(pdfPath, pdfBuffer);

    // Get PDF metadata
    const { stdout } = await execFileAsync("pdfinfo", [pdfPath]);

    const pageMatch = stdout.match(/Pages:\s+(\d+)/);

    if (!pageMatch) {
        throw new Error("Unable to determine PDF page count");
    }

    const totalPages = Number(pageMatch[1]);
    const MAX_PAGES = 20;

    if (totalPages > MAX_PAGES) {
        throw new Error(`PDF exceeds the ${MAX_PAGES}-page OCR limit`);
    }

    if (totalPages < 1) {
        throw new Error("PDF contains no pages");
    }

    // Convert all pages into PNG images
    await execFileAsync("pdftoppm", [
        "-png",
        "-r", "200",
        pdfPath,
        outputPrefix
    ]);

    // Collect and numerically sort the generated page images.
    const files = await fs.readdir(outputDir);

    const imageFiles = files
        .filter(file => /^page-\d+\.png$/.test(file))
        .sort((a, b) => {
            const pageA = Number(a.match(/\d+/)[0]);
            const pageB = Number(b.match(/\d+/)[0]);

            return pageA - pageB;
        });

    if (imageFiles.length !== totalPages) {
        throw new Error("Not all PDF pages could be converted");
    }

    return imageFiles.map(file => path.join(outputDir, file));
}

export { convertPdfToImages };