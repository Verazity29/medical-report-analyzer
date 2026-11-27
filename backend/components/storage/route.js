import express from "express";

import upload from "../../middleware/upload.js";

import { uploadReport } from "./storage-controller.js";

import {
    fetchReport,
    fetchAllReports
} from "./report-retrieval.js";

const router = express.Router();

// POST /upload — multipart field "report" -> validate, extract, store.
router.post(
    "/upload",
    upload.single("report"),
    uploadReport
);

// GET / — list all reports.
router.get("/", fetchAllReports);

// GET /:id — get one report.
router.get("/:id", fetchReport);

export default router;