import { groqJSON } from "../../utils/groq-client.js";

// Build the extraction prompt containing rules, the text, and rule candidates.
function buildExtractionPrompt(extractedText, ruleCandidates) {
    return `
You are a medical document data extraction system.

Your task is to extract laboratory test information from the supplied medical report text.

You will receive:
1. Text extracted from the medical document.
2. Candidate test results detected using rule-based extraction.

Use the extracted text as the primary source of truth.
Use the rule candidates as supporting evidence.

IMPORTANT RULES:

- Extract only information explicitly present in the report text.
- Never invent test names, values, units, or reference ranges.
- Preserve decimal values accurately.
- Preserve comparison operators such as <, >, <=, >=.
- Do not confuse a reference range with a measured value.
- Do not confuse neighbouring table columns.
- Preserve the reported abnormal flag if present.
- If no unit is provided, return null.
- If no reference range is provided, return null.
- If the result is unclear, return null rather than guessing.
- Do not diagnose the patient.
- Do not provide treatment recommendations.
- Do not infer a patient's condition from test results.
- Include source evidence for every extracted result.
- Include the page number if it can be determined.
- If rule-based extraction disagrees with the text, trust the clearly readable text.
- If the text is unclear, mark the result for review.

Return ONLY valid compact JSON (no extra whitespace, no markdown) in the following format:

{
  "document_type": "string or null",
  "tests": [
    {
      "test_name": "Hemoglobin",
      "value": 10.2,
      "unit": "g/dL",
      "reference_range": "12-16",
      "status": "Low",
      "reported_flag": "L",
      "page": 1,
      "source_evidence": "Hemoglobin 10.2 g/dL 12-16 L",
      "confidence": "high",
      "needs_review": false
    }
  ],
  "extraction_notes": [],
  "requires_manual_review": false
}

Allowed status values:
- Normal
- Low
- High
- Abnormal
- Unknown

Allowed confidence values:
- high
- medium
- low

If the report contains no identifiable test results, return an empty tests array.

EXTRACTED TEXT:
${extractedText}

RULE-BASED CANDIDATES:
${JSON.stringify(ruleCandidates.slice(0, 20))}
`;
}

// Cut text to a maximum character budget to respect the model token limit.
function truncateToTokenBudget(text, maxChars) {
    if (text.length <= maxChars) {
        return text;
    }

    return text.slice(0, maxChars);
}

// Send the prompt to Groq and return the parsed extraction result.
async function extractUsingLLM({
    extractedText,
    ruleCandidates
}) {
    // Keep the prompt comfortably under the model context window.
    const maxInputChars = Number(process.env.MAX_INPUT_CHARS || 3500);

    const boundedText = truncateToTokenBudget(extractedText || "", maxInputChars);

    const prompt = buildExtractionPrompt(boundedText, ruleCandidates);

    const { model, usage, result } = await groqJSON({
        messages: [{ role: "user", content: prompt }]
    });

    if (!result || !Array.isArray(result.tests)) {
        throw new Error("LLM returned an invalid medical extraction structure");
    }

    return { model, usage, result };
}

export { extractUsingLLM };