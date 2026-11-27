// Build counts, abnormal findings, and a text summary from analyzed parameters.
function generateAnalysisSummary(parameters) {
    const totalParameters = parameters.length;

    const normalParameters = parameters.filter(
        parameter => parameter.calculated_status === "Normal"
    );

    const highParameters = parameters.filter(
        parameter => parameter.calculated_status === "High"
    );

    const lowParameters = parameters.filter(
        parameter => parameter.calculated_status === "Low"
    );

    const abnormalParameters = parameters.filter(
        parameter => parameter.calculated_status === "Abnormal"
    );

    const unknownParameters = parameters.filter(
        parameter => parameter.calculated_status === "Unknown"
    );

    const abnormalFindings = parameters
        .filter(parameter => parameter.is_abnormal)
        .map(parameter => ({
            test_name: parameter.test_name,
            value: parameter.value,
            unit: parameter.unit,
            reference_range: parameter.reference_range,
            status: parameter.calculated_status,
            message: parameter.analysis_message
        }));

    const reviewRequired = parameters.filter(
        parameter => parameter.needs_review
    );

    return {
        total_parameters: totalParameters,

        normal_count: normalParameters.length,
        high_count: highParameters.length,
        low_count: lowParameters.length,
        abnormal_count: abnormalParameters.length,
        unknown_count: unknownParameters.length,

        abnormal_findings: abnormalFindings,

        review_required_count: reviewRequired.length,

        summary: {
            has_abnormal_findings: abnormalFindings.length > 0,

            description:
                abnormalFindings.length === 0
                    ? unknownParameters.length === totalParameters && totalParameters > 0
                        ? "No parameters could be classified using the available reference information."
                        : "No abnormal parameters were identified using the available reference information."
                    : `${abnormalFindings.length} parameter(s) were identified outside their reported reference criteria.`,

            high_parameters: highParameters.map(
                parameter => parameter.test_name
            ),

            low_parameters: lowParameters.map(
                parameter => parameter.test_name
            ),

            other_abnormal_parameters: abnormalParameters.map(
                parameter => parameter.test_name
            )
        },

        generated_at: new Date().toISOString()
    };
}

export { generateAnalysisSummary };