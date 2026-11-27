import prisma from "../../config/prisma.js";
import { analyzeMedicalReport } from "./medical-analysis.js";

// Controller: run Phase 4 analysis on a report and persist analysisData.
async function analyzeReport(req, res, next) {
    const { id } = req.params;

    try {
        const report = await prisma.medicalReport.findUnique({
            where: { id },
            select: {
                id: true,
                fileName: true,
                medicalData: true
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
                message: "Run Phase 3 extraction before Phase 4 analysis"
            });
        }

        await prisma.medicalReport.update({
            where: { id },
            data: {
                analysisStatus: "PROCESSING"
            }
        });

        const analysisData = await analyzeMedicalReport(
            report.medicalData
        );

        const updatedReport = await prisma.medicalReport.update({
            where: { id },
            data: {
                analysisData,
                analysisStatus: "COMPLETED",
                analyzedAt: new Date()
            },
            select: {
                id: true,
                fileName: true,
                analysisStatus: true,
                analysisData: true,
                analyzedAt: true
            }
        });

        return res.status(200).json({
            success: true,
            message: "Medical parameter analysis completed",
            data: updatedReport
        });

    } catch (error) {
        // Mark analysis as failed on error.
        try {
            await prisma.medicalReport.update({
                where: { id },
                data: {
                    analysisStatus: "FAILED"
                }
            });
        } catch (databaseError) {
            console.error(
                "Failed to update analysis status:",
                databaseError.message
            );
        }

        next(error);
    }
}

// Controller: return the stored analysisData for a report.
async function getReportAnalysis(req, res, next) {
    try {
        const { id } = req.params;

        const report = await prisma.medicalReport.findUnique({
            where: { id },
            select: {
                id: true,
                fileName: true,
                analysisStatus: true,
                analysisData: true,
                analyzedAt: true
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
    analyzeReport,
    getReportAnalysis
};