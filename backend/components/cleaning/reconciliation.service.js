import { normalizeTestName } from "../../utils/medical-patterns.js";

// Compare two values (string or numeric) for equality.
function valuesMatch(a, b) {
    if (a === b) {
        return true;
    }

    const numA = Number(String(a).replace(/[<>≤≥\s]/g, ""));
    const numB = Number(String(b).replace(/[<>≤≥\s]/g, ""));

    if (Number.isFinite(numA) && Number.isFinite(numB)) {
        return Math.abs(numA - numB) < 1e-6;
    }

    return false;
}

// Cross-check LLM results against rule candidates; flag agreements/discrepancies.
function reconcileExtraction(llmResult, ruleCandidates) {
    const tests = Array.isArray(llmResult?.tests) ? llmResult.tests : [];
    const candidates = Array.isArray(ruleCandidates) ? ruleCandidates : [];

    const usedCandidates = new Set();
    const discrepancies = [];

    const reconciledTests = tests.map(test => {
        const normalizedName = normalizeTestName(test.test_name || "");

        const matchIndex = candidates.findIndex(
            candidate => normalizeTestName(candidate.test_name) === normalizedName
        );

        // No matching rule candidate for this test.
        if (matchIndex === -1) {
            return {
                ...test,
                extraction_source: "LLM",
                rule_match_found: false,
                rule_value: null,
                rule_value_matches: null
            };
        }

        usedCandidates.add(matchIndex);

        const candidate = candidates[matchIndex];
        const matches = valuesMatch(test.value, candidate.value);

        // Record a discrepancy when LLM and rule values differ.
        if (!matches) {
            discrepancies.push({
                test_name: test.test_name,
                llm_value: test.value ?? null,
                rule_value: candidate.value ?? null,
                reason: "LLM value differs from rule-based candidate"
            });
        }

        return {
            ...test,
            extraction_source: "LLM",
            rule_match_found: true,
            rule_value: candidate.value ?? null,
            rule_value_matches: matches
        };
    });

    // Any rule candidate the LLM missed is recorded as a discrepancy.
    candidates.forEach((candidate, index) => {
        if (!usedCandidates.has(index)) {
            discrepancies.push({
                test_name: candidate.test_name,
                rule_value: candidate.value ?? null,
                reason: "Rule-based candidate not present in LLM output"
            });
        }
    });

    return {
        ...llmResult,
        tests: reconciledTests,
        discrepancies
    };
}

export { reconcileExtraction };