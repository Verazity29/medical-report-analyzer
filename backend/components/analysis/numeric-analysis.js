// Parse a value into a finite number, rejecting comparison operators like <5.
function parseNumericValue(value) {
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : null;
    }

    if (typeof value !== "string") {
        return null;
    }

    const cleaned = value
        .replace(/,/g, "")
        .trim();

    // Avoid treating values like <5 or >200 as exact measurements.
    if (/^[<>≤≥]/.test(cleaned)) {
        return null;
    }

    if (!/^-?\d+(?:\.\d+)?$/.test(cleaned)) {
        return null;
    }

    const parsed = Number(cleaned);

    return Number.isFinite(parsed) ? parsed : null;
}

// Parse many reference-range formats into a structured bound/range object.
function parseReferenceRange(range) {
    if (typeof range !== "string" && typeof range !== "number") {
        return null;
    }

    const normalized = String(range)
        .replace(/,/g, "")
        .trim()
        .toLowerCase();

    // Example: Below 10, <10, <=10
    let match = normalized.match(
        /^(?:below|less than|<)\s*(-?\d+(?:\.\d+)?)$/
    );

    if (match) {
        return {
            type: "upper-bound",
            max: Number(match[1]),
            inclusive: false
        };
    }

    match = normalized.match(
        /^(?:at most|up to|<=|≤)\s*(-?\d+(?:\.\d+)?)$/
    );

    if (match) {
        return {
            type: "upper-bound",
            max: Number(match[1]),
            inclusive: true
        };
    }

    // Example: Above 5, >5, >=5
    match = normalized.match(
        /^(?:above|greater than|>)\s*(-?\d+(?:\.\d+)?)$/
    );

    if (match) {
        return {
            type: "lower-bound",
            min: Number(match[1]),
            inclusive: false
        };
    }

    match = normalized.match(
        /^(?:at least|>=|≥)\s*(-?\d+(?:\.\d+)?)$/
    );

    if (match) {
        return {
            type: "lower-bound",
            min: Number(match[1]),
            inclusive: true
        };
    }

    // Example: 12-16, 12 to 16
    match = normalized.match(
        /^(-?\d+(?:\.\d+)?)\s*(?:-|to)\s*(-?\d+(?:\.\d+)?)$/
    );

    if (match) {
        const min = Number(match[1]);
        const max = Number(match[2]);

        if (min > max) {
            return null;
        }

        return {
            type: "range",
            min,
            max
        };
    }

    // Example: 5.5
    match = normalized.match(
        /^(-?\d+(?:\.\d+)?)$/
    );

    if (match) {
        return {
            type: "exact",
            value: Number(match[1])
        };
    }

    return null;
}

// Compare a numeric value against a parsed range -> Normal/Low/High/Abnormal.
function compareNumericValue(value, range) {
    if (range.type === "range") {
        if (value < range.min) return "Low";
        if (value > range.max) return "High";

        return "Normal";
    }

    if (range.type === "upper-bound") {
        const isNormal = range.inclusive
            ? value <= range.max
            : value < range.max;

        return isNormal ? "Normal" : "High";
    }

    if (range.type === "lower-bound") {
        const isNormal = range.inclusive
            ? value >= range.min
            : value > range.min;

        return isNormal ? "Normal" : "Low";
    }

    if (range.type === "exact") {
        return value === range.value ? "Normal" : "Abnormal";
    }

    return "Unknown";
}

// Analyze one numeric parameter and return status + human-readable message.
function analyzeNumericParameter(value, referenceRange) {
    const numericValue = parseNumericValue(value);
    const parsedRange = parseReferenceRange(referenceRange);

    if (numericValue === null) {
        return {
            type: "numeric",
            status: "Unknown",
            numericValue: null,
            parsedRange,
            message: "Result is not an unambiguous numeric value."
        };
    }

    if (!parsedRange) {
        return {
            type: "numeric",
            status: "Unknown",
            numericValue,
            parsedRange: null,
            message: "Numeric reference range could not be interpreted."
        };
    }

    const status = compareNumericValue(
        numericValue,
        parsedRange
    );

    return {
        type: "numeric",
        status,
        numericValue,
        parsedRange,
        message:
            status === "Normal"
                ? "Result is within the provided reference limit."
                : status === "Low"
                    ? "Result is below the provided reference limit."
                    : status === "High"
                        ? "Result is above the provided reference limit."
                        : "Result does not match the exact reference value."
    };
}

export {
    parseNumericValue,
    parseReferenceRange,
    compareNumericValue,
    analyzeNumericParameter
};