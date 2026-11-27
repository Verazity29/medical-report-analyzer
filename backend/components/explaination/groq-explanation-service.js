import { groqJSON } from "../../utils/groq-client.js";
import { buildExplanationPrompt } from "./explaination-prompt.js";

// Call Groq with the explanation prompt and return the parsed result.
async function generateMedicalExplanation(medicalData, analysisData) {
    const prompt = buildExplanationPrompt(
        medicalData,
        analysisData
    );

    const { model, usage, result } = await groqJSON({
        messages: [
            {
                role: "system",
                content:
                    "You explain medical report data in simple language. " +
                    "Follow the supplied data strictly. Never diagnose."
            },
            {
                role: "user",
                content: prompt
            }
        ]
    });

    return { model, usage, result };
}

export { generateMedicalExplanation };