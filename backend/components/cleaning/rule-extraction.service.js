import { normalizeTestName } from "../../utils/medical-patterns.js";

const UNIT_PATTERN = "(?:[a-zA-Z%μ/]+(?:\\^?\\d+)?(?:/\\S+)?)";
const VALUE_PATTERN = "([<>≤≥]?\\s*\\d+(?:\\.\\d+)?)";
const RANGE_PATTERN = "(\\d+(?:\\.\\d+)?\\s*(?:-|to|–)\\s*\\d+(?:\\.\\d+)?)";

// Parse one line into a rule-based candidate (name/value/unit/range/flag).
function parseLine(line) {
    const nameMatch = line.match(/^\s*([A-Za-z][A-Za-z\s().-]*?)\s*[:.]?\s*(?=[<>≤≥]?\s*\d)/);

    if (!nameMatch) {
        return null;
    }

    const rawName = nameMatch[1].trim();

    if (!rawName || rawName.length > 40) {
        return null;
    }

    const rest = line.slice(nameMatch[0].length);

    const valueMatch = rest.match(new RegExp(`^\\s*${VALUE_PATTERN}`));

    if (!valueMatch) {
        return null;
    }

    const value = valueMatch[1].replace(/\s+/g, "");

    const afterValue = rest.slice(valueMatch[0].length);

    const unitMatch = afterValue.match(new RegExp(`^\\s*(${UNIT_PATTERN})`));
    const unit = unitMatch ? unitMatch[1] : null;

    const rangeMatch = line.match(new RegExp(RANGE_PATTERN));
    const referenceRange = rangeMatch ? rangeMatch[1].replace(/\s+/g, "") : null;

    const flagMatch = line.match(/(?:\s|^)([HL])\s*$/);

    return {
        test_name: normalizeTestName(rawName),
        value,
        unit,
        reference_range: referenceRange,
        reported_flag: flagMatch ? flagMatch[1] : null,
        source_evidence: line.trim()
    };
}

// Run rule-based extraction over all lines, returning valid candidates.
function extractRuleCandidates(lines) {
    const candidates = [];

    for (const line of lines) {
        const parsed = parseLine(line);

        if (parsed && parsed.value !== null) {
            candidates.push(parsed);
        }
    }

    return candidates;
}

export { extractRuleCandidates };