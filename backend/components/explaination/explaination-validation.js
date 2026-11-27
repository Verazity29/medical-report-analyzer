const DISCLAIMER =
    "This report explanation is for informational purposes only. " +
    "It does not replace professional medical advice, diagnosis or treatment. " +
    "Discuss your results with a qualified healthcare professional.";

// Normalize a test name for loose matching (lowercase, alphanumeric only).
function normalizeName(name) {
    return String(name || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
}

// Return trimmed string, or a fallback when the value is not a string.
function safeText(value, fallback = "") {
    return typeof value === "string"
        ? value.trim()
        : fallback;
}

// Rebuild the explanation from authoritative data so the LLM can't hallucinate.
function validateExplanation(
    llmResult,
    medicalData,
    analysisData
) {
    if (!llmResult || typeof llmResult !== "object") {
        throw new Error("Invalid explanation structure returned by Groq");
    }

    // Tolerate models that omit empty arrays or use alternate keys.
    llmResult = {
        ...llmResult,
        sections: Array.isArray(llmResult.sections)
            ? llmResult.sections
            : [],
        abnormal_findings: Array.isArray(llmResult.abnormal_findings)
            ? llmResult.abnormal_findings
            : Array.isArray(llmResult.abnormal_findings_explanation)
                ? llmResult.abnormal_findings_explanation
                : [],
        glossary: Array.isArray(llmResult.glossary)
            ? llmResult.glossary
            : []
    };

    const medicalTests = medicalData.tests || [];
    const analyzedTests = analysisData.parameters || [];

    // Pair each medical test with its analysis result (authoritative source).
    const authoritativeTests = new Map();

    for (let i = 0; i < medicalTests.length; i++) {
        const original = medicalTests[i];

        const analysis = analyzedTests.find(parameter =>
            normalizeName(parameter.test_name) ===
            normalizeName(original.test_name)
        );

        if (!analysis) {
            continue;
        }

        authoritativeTests.set(
            normalizeName(original.test_name),
            {
                original,
                analysis
            }
        );
    }

    // Collect LLM explanations by test name.
    const explanationMap = new Map();

    for (const section of llmResult.sections) {
        if (!Array.isArray(section.parameters)) {
            continue;
        }

        for (const parameter of section.parameters) {
            const key = normalizeName(parameter.test_name);

            if (
                authoritativeTests.has(key) &&
                !explanationMap.has(key)
            ) {
                explanationMap.set(key, {
                    section_name: safeText(
                        section.section_name,
                        "Other Tests"
                    ),

                    simple_explanation: safeText(
                        parameter.simple_explanation
                    ),

                    result_explanation: safeText(
                        parameter.result_explanation
                    ),

                    importance: safeText(
                        parameter.importance
                    )
                });
            }
        }
    }

    // Reconstruct parameter information from authoritative data.
    const sectionsMap = new Map();

    for (const [key, { original, analysis }] of authoritativeTests) {
        const explanation = explanationMap.get(key);

        const sectionName =
            explanation?.section_name || "Other Tests";

        if (!sectionsMap.has(sectionName)) {
            sectionsMap.set(sectionName, []);
        }

        sectionsMap.get(sectionName).push({
            test_name: original.test_name,

            value: original.value ?? null,
            unit: original.unit || null,
            reference_range: original.reference_range || null,

            status: analysis.calculated_status,

            simple_explanation:
                explanation?.simple_explanation ||
                "An explanation was not available for this parameter.",

            result_explanation:
                explanation?.result_explanation ||
                "Please discuss this result with a healthcare professional.",

            importance:
                explanation?.importance ||
                "This parameter is measured as part of the medical report.",

            needs_review: Boolean(analysis.needs_review)
        });
    }

    const sections = Array.from(
        sectionsMap,
        ([sectionName, parameters]) => ({
            section_name: sectionName,
            description: "",
            parameters
        })
    );

    // Only use explanations for actual abnormal findings.
    const abnormalFindings = analysisData.parameters
        .filter(parameter => parameter.is_abnormal)
        .map(parameter => {
            const suppliedExplanation =
                llmResult.abnormal_findings.find(
                    item =>
                        normalizeName(item.test_name) ===
                        normalizeName(parameter.test_name)
                );

            return {
                test_name: parameter.test_name,
                value: parameter.value,
                unit: parameter.unit,
                reference_range: parameter.reference_range,
                status: parameter.calculated_status,

                explanation: safeText(
                    suppliedExplanation?.explanation,
                    parameter.analysis_message
                )
            };
        });

    return {
        overview: safeText(
            llmResult.overview,
            "This report contains the medical test results listed below."
        ),

        sections,

        abnormal_findings_explanation: abnormalFindings,

        glossary: llmResult.glossary
            .filter(item =>
                typeof item.term === "string" &&
                typeof item.meaning === "string"
            )
            .map(item => ({
                term: item.term.trim(),
                meaning: item.meaning.trim()
            })),

        disclaimer: DISCLAIMER
    };
}

export { validateExplanation };