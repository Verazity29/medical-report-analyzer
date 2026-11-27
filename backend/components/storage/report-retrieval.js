import {
    getReportById,
    getAllReports
} from "./report-service.js";

// Controller: return a single report by :id (404 if missing).
async function fetchReport(req, res, next) {
    try {
        const report = await getReportById(req.params.id);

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

// Controller: return all reports with a count.
async function fetchAllReports(req, res, next) {
    try {
        const reports = await getAllReports();

        return res.status(200).json({
            success: true,
            count: reports.length,
            data: reports
        });

    } catch (error) {
        next(error);
    }
}

export { fetchReport, fetchAllReports };