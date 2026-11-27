import express from "express";

import {
    generateExplanation,
    getExplanation
} from "./explaination-controller.js";

const router = express.Router();

// POST /:id/explain — run Phase 5 explanation.
router.post("/:id/explain", generateExplanation);

// GET /:id/explanation — read stored explanation result.
router.get("/:id/explanation", getExplanation);

export default router;