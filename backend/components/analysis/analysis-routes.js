import express from "express";

import {
    analyzeReport,
    getReportAnalysis
} from "./analysis-controller.js";

const router = express.Router();

// POST /:id/analyze — run Phase 4 analysis.
router.post("/:id/analyze", analyzeReport);

// GET /:id/analysis — read stored analysis result.
router.get("/:id/analysis", getReportAnalysis);

export default router;