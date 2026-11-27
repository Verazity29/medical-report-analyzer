// Canonical test name -> list of alias regexes (e.g. "Hb" -> Hemoglobin).

export const medicalTestAliases = {
    "Hemoglobin": [
        /^hb$/i,
        /^hgb$/i,
        /^haemoglobin$/i,
        /^hemoglobin$/i
    ],

    "RBC Count": [
        /^rbc$/i,
        /^red blood cell count$/i
    ],

    "WBC Count": [
        /^wbc$/i,
        /^total leukocyte count$/i,
        /^total leucocyte count$/i,
        /^tlc$/i
    ],

    "Platelet Count": [
        /^platelets?$/i,
        /^platelet count$/i
    ],

    "Hematocrit": [
        /^hct$/i,
        /^pcv$/i,
        /^packed cell volume$/i,
        /^hematocrit$/i
    ],

    "MCV": [/^mcv$/i, /^mean corpuscular volume$/i],

    "MCH": [/^mch$/i, /^mean corpuscular hemoglobin$/i],

    "MCHC": [/^mchc$/i],

    "ESR": [/^esr$/i, /^erythrocyte sedimentation rate$/i],

    "Fasting Blood Glucose": [
        /^fbs$/i,
        /^fasting blood sugar$/i,
        /^fasting glucose$/i
    ],

    "Random Blood Glucose": [
        /^rbs$/i,
        /^random blood sugar$/i,
        /^random glucose$/i
    ],

    "HbA1c": [
        /^hba1c$/i,
        /^glycated hemoglobin$/i,
        /^glycosylated hemoglobin$/i
    ],

    "Total Cholesterol": [
        /^total cholesterol$/i,
        /^cholesterol total$/i
    ],

    "HDL Cholesterol": [/^hdl$/i, /^hdl cholesterol$/i],

    "LDL Cholesterol": [/^ldl$/i, /^ldl cholesterol$/i],

    "Triglycerides": [/^triglycerides?$/i, /^tg$/i],

    "Creatinine": [/^creatinine$/i, /^serum creatinine$/i],

    "Blood Urea": [/^blood urea$/i, /^urea$/i],

    "BUN": [/^bun$/i, /^blood urea nitrogen$/i],

    "Uric Acid": [/^uric acid$/i],

    "Total Bilirubin": [/^total bilirubin$/i],

    "Direct Bilirubin": [/^direct bilirubin$/i],

    "AST": [/^ast$/i, /^sgot$/i, /^aspartate aminotransferase$/i],

    "ALT": [/^alt$/i, /^sgpt$/i, /^alanine aminotransferase$/i],

    "ALP": [/^alp$/i, /^alkaline phosphatase$/i],

    "Total Protein": [/^total protein$/i],

    "Albumin": [/^albumin$/i, /^serum albumin$/i]
};

// Map any known alias/abbreviation to its canonical test name.
export function normalizeTestName(name) {
    const cleanedName = name
        .replace(/[:*]+$/g, "")
        .trim();

    for (const [canonicalName, aliases] of Object.entries(
        medicalTestAliases
    )) {
        if (
            canonicalName.toLowerCase() === cleanedName.toLowerCase() ||
            aliases.some(pattern => pattern.test(cleanedName))
        ) {
            return canonicalName;
        }
    }

    return cleanedName;
}