import {
    generateMedicalExplanation
} from "./groq-explanation-service.js";

import {
    validateExplanation
} from "./explaination-validation.js";

// Orchestrator for Phase 5: generate LLM explanation, then validate it.
async function explainMedicalReport(medicalData, analysisData) {
    if (!medicalData || !Array.isArray(medicalData.tests)) {
        throw new Error("Phase 3 medical data is missing");
    }

    if (!analysisData || !Array.isArray(analysisData.parameters)) {
        throw new Error("Phase 4 analysis data is missing");
    }

    if (
        analysisData.parameters.length !==
        medicalData.tests.length
    ) {
        throw new Error(
            "Phase 3 and Phase 4 parameter counts do not match"
        );
    }

    // Step 1: Ask Groq to explain the supplied medical information.
    const llmResponse = await generateMedicalExplanation(
        medicalData,
        analysisData
    );

    // Step 2: Validate and reconstruct the response.
    const validatedExplanation = validateExplanation(
        llmResponse.result,
        medicalData,
        analysisData
    );

    // Step 3: Return final Phase 5 data.
    return {
        ...validatedExplanation,

        processing_metadata: {
            method: "GROQ_LLM_EXPLANATION",
            model: llmResponse.model,
            usage: llmResponse.usage,
            generated_at: new Date().toISOString()
        }
    };
}

export { explainMedicalReport };