// Build a single medical-test result object in the standard output shape.
export const createMedicalTest = ({
    testName,
    value,
    unit = null,
    referenceRange = null,
    reportedFlag = null,
    status = "UNKNOWN",
    sourceLine = null
}) => ({
    test_name: testName,
    value,
    unit,
    reference_range: referenceRange,
    reported_flag: reportedFlag,
    status,
    source_line: sourceLine,
    validation: {
        is_valid: true,
        warnings: []
    }
});

// Wrap a list of tests with report id and extraction metadata.
export const createExtractionResponse = (reportId, tests, metadata = {}) => ({
    report_id: reportId,
    tests,
    metadata: {
        total_tests: tests.length,
        extracted_at: new Date().toISOString(),
        ...metadata
    }
});