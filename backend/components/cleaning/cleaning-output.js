// Normalize raw report text into a clean array of non-empty lines.
function preprocessText(text) {
    if (!text || typeof text !== "string") {
        throw new Error("Invalid report text");
    }

    let cleanedText = text
        .replace(/\r\n/g, "\n")
        .replace(/\r/g, "\n")
        .replace(/\u00A0/g, " ")
        .replace(/[ \t]+/g, " ")
        .replace(/[|]+/g, " | ")
        .replace(/[–—]/g, "-")
        .replace(/\n{3,}/g, "\n\n");

    const lines = cleanedText
        .split("\n")
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .filter(line => !/^[-_=|. ]+$/.test(line));

    return lines;
}

export { preprocessText };