import { preprocessMedicalText } from "./preprocessing.service.js";
import { extractRuleCandidates } from "./rule-extraction.service.js";
import { extractUsingLLM } from "./llm-extension.js";
import { reconcileExtraction } from "./reconciliation.service.js";
import { validateMedicalData } from "./validate-ouput.js";

// Orchestrator for Phase 3: clean -> rules -> LLM -> reconcile -> validate.
async function processMedicalReport(report) {
    if (!report) {
        throw new Error("Medical report not found");
    }

    if (!report.filePath) {
        throw new Error("Original report file is missing");
    }

    // Step 1: Clean existing extracted text.
    const { cleanedText, lines } = preprocessMedicalText(
        report.extractedText
    );

    // Step 2: Extract candidate results using rules.
    const ruleCandidates = extractRuleCandidates(lines);

    // Step 3: Send original document + extracted text + candidates to LLM.
    const llmResponse = await extractUsingLLM({
        filePath: report.filePath,
        fileType: report.fileType,
        fileName: report.fileName,
        extractedText: cleanedText,
        ruleCandidates
    });

    // Step 4: Compare LLM results with rule-based candidates.
    const reconciled = reconcileExtraction(
        llmResponse.result,
        ruleCandidates
    );

    // Step 5: Validate the final output.
    const validated = validateMedicalData(reconciled);

    return {
        ...validated,

        processing_metadata: {
            model: llmResponse.model,
            usage: llmResponse.usage,
            rule_candidates_count: ruleCandidates.length,
            extraction_method: "RULES + LLM + VALIDATION",
            processed_at: new Date().toISOString()
        }
    };
}

export { processMedicalReport };