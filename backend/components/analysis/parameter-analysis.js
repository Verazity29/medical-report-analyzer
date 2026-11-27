import {
    analyzeNumericParameter,
    parseNumericValue
} from "./numeric-analysis.js";

import {
    analyzeTextualParameter
} from "./textual-analysis.js";

// Map a reported flag (H/L/N/Abnormal) to a status string.
function normalizeReportedFlag(flag) {
    if (!flag) return null;

    const normalized = String(flag).trim().toUpperCase();

    if (["H", "HIGH"].includes(normalized)) return "High";
    if (["L", "LOW"].includes(normalized)) return "Low";
    if (["N", "NORMAL"].includes(normalized)) return "Normal";
    if (normalized === "ABNORMAL") return "Abnormal";

    return null;
}

// Analyze a single test (numeric or textual) and flag discrepancies.
function analyzeParameter(test) {
    const value = test.value;
    const referenceRange = test.reference_range;

    let analysis;

    // Decide whether this is a numerical result.
    if (parseNumericValue(value) !== null) {
        analysis = analyzeNumericParameter(
            value,
            referenceRange
        );
    } else {
        analysis = analyzeTextualParameter(
            value,
            referenceRange
        );
    }

    const reportedStatus = normalizeReportedFlag(
        test.reported_flag
    );

    const discrepancies = [];

    // Flag when the calculated status disagrees with the lab flag.
    if (
        reportedStatus &&
        analysis.status !== "Unknown" &&
        reportedStatus !== analysis.status
    ) {
        discrepancies.push(
            `Calculated status (${analysis.status}) differs from laboratory flag (${reportedStatus}).`
        );
    }

    const isAbnormal = [
        "High",
        "Low",
        "Abnormal"
    ].includes(analysis.status);

    return {
        test_name: test.test_name,
        value: value ?? null,
        unit: test.unit || null,
        reference_range: referenceRange || null,

        analysis_type: analysis.type,
        calculated_status: analysis.status,
        reported_status: reportedStatus,

        is_abnormal: isAbnormal,

        analysis_message: analysis.message,

        source_evidence: test.source_evidence || null,
        confidence: test.confidence || "low",

        needs_review:
            Boolean(test.needs_review) ||
            analysis.status === "Unknown" ||
            discrepancies.length > 0,

        discrepancies
    };
}

// Analyze every test in the array.
function analyzeAllParameters(tests) {
    if (!Array.isArray(tests)) {
        throw new Error("Medical tests must be an array");
    }

    return tests.map(analyzeParameter);
}

export {
    analyzeParameter,
    analyzeAllParameters
};