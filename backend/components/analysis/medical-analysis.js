import { analyzeAllParameters } from "./parameter-analysis.js";

import {
    generateAnalysisSummary
} from "./summary-analysis.js";

// Orchestrator for Phase 4: analyze each parameter, then summarize.
async function analyzeMedicalReport(medicalData) {
    if (!medicalData || !Array.isArray(medicalData.tests)) {
        throw new Error(
            "Valid Phase 3 medical data is required before analysis"
        );
    }

    if (medicalData.tests.length === 0) {
        throw new Error(
            "No medical parameters were extracted in Phase 3"
        );
    }

    // Step 1: Analyze each parameter independently.
    const parameters = analyzeAllParameters(
        medicalData.tests
    );

    // Step 2: Generate deterministic overall summary.
    const summary = generateAnalysisSummary(
        parameters
    );

    // Step 3: Return complete Phase 4 result.
    return {
        report_analysis_version: "1.0",

        total_parameters: parameters.length,

        parameters,

        summary,

        processing_metadata: {
            method: "DETERMINISTIC_RULE_BASED_ANALYSIS",
            llm_used: false,
            analyzed_at: new Date().toISOString()
        }
    };
}

export { analyzeMedicalReport };