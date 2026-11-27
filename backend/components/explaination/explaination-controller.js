import prisma from "../../config/prisma.js";

import {
    explainMedicalReport
} from "./explaination-orchestrator.js";

// Controller: run Phase 5 explanation for a report and persist the result.
async function generateExplanation(req, res, next) {
    const { id } = req.params;

    try {
        const report = await prisma.medicalReport.findUnique({
            where: { id },
            select: {
                id: true,
                fileName: true,
                medicalData: true,
                analysisData: true
            }
        });

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Medical report not found"
            });
        }

        if (!report.medicalData) {
            return res.status(400).json({
                success: false,
                message: "Run Phase 3 extraction first"
            });
        }

        if (!report.analysisData) {
            return res.status(400).json({
                success: false,
                message: "Run Phase 4 analysis first"
            });
        }

        await prisma.medicalReport.update({
            where: { id },
            data: {
                explanationStatus: "PROCESSING"
            }
        });

        // Run Phase 5.
        const explanationData = await explainMedicalReport(
            report.medicalData,
            report.analysisData
        );

        const updatedReport = await prisma.medicalReport.update({
            where: { id },
            data: {
                aiExplanationData: explanationData,
                explanationStatus: "COMPLETED",
                explainedAt: new Date()
            },
            select: {
                id: true,
                fileName: true,
                explanationStatus: true,
                aiExplanationData: true,
                explainedAt: true
            }
        });

        return res.status(200).json({
            success: true,
            message: "Medical report explanation generated successfully",
            data: updatedReport
        });

    } catch (error) {
        // Mark explanation as failed on error.
        try {
            await prisma.medicalReport.update({
                where: { id },
                data: {
                    explanationStatus: "FAILED"
                }
            });
        } catch (databaseError) {
            console.error(
                "Failed to update explanation status:",
                databaseError.message
            );
        }

        next(error);
    }
}

// Controller: return the stored aiExplanationData for a report.
async function getExplanation(req, res, next) {
    try {
        const { id } = req.params;

        const report = await prisma.medicalReport.findUnique({
            where: { id },
            select: {
                id: true,
                fileName: true,
                explanationStatus: true,
                aiExplanationData: true,
                explainedAt: true
            }
        });

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Medical report not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: report
        });

    } catch (error) {
        next(error);
    }
}

export {
    generateExplanation,
    getExplanation
};