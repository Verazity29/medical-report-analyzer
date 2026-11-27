// Parse a value into a finite number, or null if it has comparison operators.
function parseNumericValue(value) {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }

    if (typeof value !== "string") {
        return null;
    }

    const cleaned = value.replace(/,/g, "").trim();

    // Do not remove comparison operators.
    if (/[<>≤≥]/.test(cleaned)) {
        return null;
    }

    if (!/^-?\d+(\.\d+)?$/.test(cleaned)) {
        return null;
    }

    const parsed = Number(cleaned);

    return Number.isFinite(parsed) ? parsed : null;
}

// Parse a "min-max" reference range string into { min, max } or null.
function parseReferenceRange(range) {
    if (typeof range !== "string") {
        return null;
    }

    const match = range.match(
        /^\s*(-?\d+(?:\.\d+)?)\s*(?:-|to)\s*(-?\d+(?:\.\d+)?)\s*$/i
    );

    if (!match) {
        return null;
    }

    const min = Number(match[1]);
    const max = Number(match[2]);

    if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) {
        return null;
    }

    return { min, max };
}

// Map a reported flag (H/L/N/Abnormal) to a status string.
function getReportedStatus(flag) {
    if (!flag) return null;

    const normalized = String(flag).trim().toUpperCase();

    if (["L", "LOW"].includes(normalized)) return "Low";
    if (["H", "HIGH"].includes(normalized)) return "High";
    if (["N", "NORMAL"].includes(normalized)) return "Normal";
    if (normalized === "ABNORMAL") return "Abnormal";

    return null;
}

// Validate and normalize a single test; derive status and collect warnings.
function validateTest(test) {
    const warnings = [];

    const testName =
        typeof test.test_name === "string"
            ? test.test_name.trim()
            : "";

    if (!testName) {
        warnings.push("Missing test name");
    }

    const validValue =
        typeof test.value === "number" ||
        typeof test.value === "string" ||
        test.value === null;

    if (!validValue) {
        warnings.push("Invalid result value type");
    }

    const referenceRange =
        typeof test.reference_range === "string"
            ? test.reference_range.trim() || null
            : null;

    const numericValue = parseNumericValue(test.value);
    const numericRange = parseReferenceRange(referenceRange);

    const reportedStatus = getReportedStatus(test.reported_flag);

    let status = test.status || "Unknown";

    // A clearly reported H/L flag takes precedence.
    if (reportedStatus) {
        status = reportedStatus;
    } else if (numericValue !== null && numericRange) {
        // Only derive status when both values and range are unambiguous.
        if (numericValue < numericRange.min) {
            status = "Low";
        } else if (numericValue > numericRange.max) {
            status = "High";
        } else {
            status = "Normal";
        }
    } else if (
        !["Normal", "Low", "High", "Abnormal", "Unknown"].includes(status)
    ) {
        status = "Unknown";
        warnings.push("Unrecognized status");
    }

    if (test.value === null || test.value === undefined) {
        warnings.push("Result value is missing");
    }

    if (!test.unit) {
        warnings.push("Unit not found in report");
    }

    if (!referenceRange) {
        warnings.push("Reference range not found in report");
    }

    const confidence = ["high", "medium", "low"].includes(
        String(test.confidence).toLowerCase()
    )
        ? String(test.confidence).toLowerCase()
        : "low";

    return {
        test_name: testName,
        value: test.value ?? null,
        unit: test.unit || null,
        reference_range: referenceRange,
        status,
        reported_flag: test.reported_flag || null,
        page: Number.isInteger(test.page) && test.page > 0
            ? test.page
            : null,
        source_evidence: test.source_evidence || null,
        confidence,
        needs_review: Boolean(test.needs_review) || warnings.length > 0,
        validation_warnings: warnings,
        extraction_source: test.extraction_source || "LLM",
        rule_match_found: test.rule_match_found ?? false,
        rule_value: test.rule_value ?? null,
        rule_value_matches: test.rule_value_matches ?? null
    };
}

// Validate the full extraction result and compute review flags.
function validateMedicalData(data) {
    if (!data || !Array.isArray(data.tests)) {
        throw new Error("Invalid medical extraction data");
    }

    const tests = data.tests.map(validateTest);

    const invalidTests = tests.filter(test => !test.test_name);

    if (invalidTests.length > 0) {
        throw new Error("Some extracted tests have missing names");
    }

    const requiresManualReview =
        Boolean(data.requires_manual_review) ||
        tests.some(test => test.needs_review) ||
        (data.discrepancies || []).length > 0;

    return {
        document_type: data.document_type || null,
        tests,
        discrepancies: data.discrepancies || [],
        extraction_notes: data.extraction_notes || [],
        requires_manual_review: requiresManualReview,
        validation: {
            total_tests: tests.length,
            tests_requiring_review: tests.filter(
                test => test.needs_review
            ).length,
            validated_at: new Date().toISOString()
        }
    };
}

export { validateMedicalData };