import express from "express";

import upload from "../../../middleware/upload.js";
import { extractOCR } from "./controller.js";

const router = express.Router();

// POST /extract/ocr — accepts one file field "file" and runs OCR.
router.post("/extract/ocr", upload.single("file"), extractOCR);

export default router;