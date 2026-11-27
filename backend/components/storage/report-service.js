import prisma from "../../config/prisma.js";

// Insert a new MedicalReport row with extracted data.
async function createReport(data) {
    return await prisma.medicalReport.create({
        data: {
            fileName: data.fileName,
            fileType: data.fileType,
            filePath: data.filePath,
            extractionMethod: data.extractionMethod,
            extractedText: data.extractedText,
            totalPages: data.totalPages
        }
    });
}

// Fetch a single report by id.
async function getReportById(id) {
    return await prisma.medicalReport.findUnique({
        where: { id }
    });
}

// Fetch all reports, newest first.
async function getAllReports() {
    return await prisma.medicalReport.findMany({
        orderBy: {
            createdAt: "desc"
        }
    });
}

export {
    createReport,
    getReportById,
    getAllReports
};