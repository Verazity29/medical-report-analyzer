// Normalize a value to trimmed lowercase text with single spaces.
function normalizeText(value) {
    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
}

// Split a textual reference range into a list of expected values.
function parseExpectedTextValues(referenceRange) {
    if (!referenceRange) {
        return [];
    }

    return String(referenceRange)
        .split(/\s*(?:\/|\bor\b|,|;)\s*/i)
        .map(normalizeText)
        .filter(Boolean);
}

// Analyze a textual (non-numeric) parameter against expected values.
function analyzeTextualParameter(value, referenceRange) {
    const normalizedValue = normalizeText(value);

    const expectedValues = parseExpectedTextValues(
        referenceRange
    );

    if (!normalizedValue) {
        return {
            type: "textual",
            status: "Unknown",
            message: "Textual result is missing."
        };
    }

    if (expectedValues.length === 0) {
        return {
            type: "textual",
            status: "Unknown",
            message: "No textual reference value was provided."
        };
    }

    const isExpected = expectedValues.includes(normalizedValue);

    return {
        type: "textual",
        status: isExpected ? "Normal" : "Abnormal",
        expectedValues,
        message: isExpected
            ? "Result matches the report-provided expected value."
            : "Result does not match the report-provided expected value."
    };
}

export {
    normalizeText,
    parseExpectedTextValues,
    analyzeTextualParameter
};