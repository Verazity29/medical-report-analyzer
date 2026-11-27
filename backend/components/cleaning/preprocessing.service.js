import { preprocessText } from "./cleaning-output.js";

// Clean the extracted text and return both joined text and line array.
function preprocessMedicalText(text) {
    if (!text || typeof text !== "string") {
        throw new Error("Invalid report text");
    }

    const lines = preprocessText(text);
    const cleanedText = lines.join("\n");

    return { cleanedText, lines };
}

export { preprocessMedicalText };