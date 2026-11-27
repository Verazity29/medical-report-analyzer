import prisma from "../../config/prisma.js";

import { processMedicalReport as runExtraction } from "./preprocess-text.js";


// Controller: run Phase 3 extraction for a report and persist medicalData.
async function processMedicalReport(req, res, next) {
    const { id } = req.params;

    try {
        const report = await prisma.medicalReport.findUnique({
            where: { id }
        });

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Medical report not found"
            });
        }

        if (!report.extractedText?.trim()) {
            return res.status(400).json({
                success: false,
                message: "No extracted text available for this report"
            });
        }

        await prisma.medicalReport.update({
            where: { id },
            data: {
                processingStatus: "PROCESSING"
            }
        });

        const medicalData = await runExtraction(report);

        // No tests found -> mark failed.
        if (!medicalData.tests || medicalData.tests.length === 0) {
            await prisma.medicalReport.update({
                where: { id },
                data: {
                    processingStatus: "FAILED"
                }
            });

            return res.status(422).json({
                success: false,
                message: "No medical test results could be extracted",
                data: medicalData
            });
        }

        const updatedReport = await prisma.medicalReport.update({
            where: { id },
            data: {
                medicalData,
                processingStatus: "COMPLETED"
            }
        });

        return res.status(200).json({
            success: true,
            message: "Medical information extracted successfully",
            data: updatedReport.medicalData
        });

    } catch (error) {
        // Mark the report as failed on any error.
        await prisma.medicalReport.updateMany({
            where: { id },
            data: {
                processingStatus: "FAILED"
            }
        }).catch(() => {});

        next(error);
    }
}


// Controller: return the stored medicalData for a report.
async function getMedicalData(req, res, next) {
    try {
        const report = await prisma.medicalReport.findUnique({
            where: {
                id: req.params.id
            },
            select: {
                id: true,
                fileName: true,
                medicalData: true,
                processingStatus: true,
                createdAt: true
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
    processMedicalReport,
    getMedicalData
};