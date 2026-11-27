import express from "express";

import {
    processMedicalReport,
    getMedicalData
} from "./extraction-controller.js";

const router = express.Router();

// POST /:id/extract — run Phase 3 extraction.
router.post("/:id/extract", processMedicalReport);

// GET /:id/medical-data — read stored extraction result.
router.get("/:id/medical-data", getMedicalData);

export default router;