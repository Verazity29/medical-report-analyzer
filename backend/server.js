import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import documentRoutes from "./components/extraction/ocr/route.js";
import reportRoutes from "./components/storage/route.js";
import cleaningRoutes from "./components/cleaning/cleaning-routes.js";
import analysisRoutes from "./components/analysis/analysis-routes.js";
import explanationRoutes from "./components/explaination/explaination-routes.js";

// Load environment variables from .env into process.env.
dotenv.config();

const app = express();

// Allow requests from the frontend dev server (CORS).
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

// Parse incoming JSON request bodies.
app.use(express.json());

// Health check: confirms the API is running.
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Medical Report Analyzer API is running"
    });
});

// Document routes
app.use("/api/documents", documentRoutes);

// Report storage routes
app.use("/api/reports", reportRoutes);

// Medical data cleaning / extraction routes
app.use("/api/cleaning", cleaningRoutes);

// Medical parameter analysis routes
app.use("/api/analysis", analysisRoutes);

// AI explanation routes
app.use("/api/explanation", explanationRoutes);

// Global error handler: maps known errors to HTTP status codes.
app.use((err, req, res, next) => {
    console.error("Error:", err.message);

    let statusCode = 500;

    if (err.code === "LIMIT_FILE_SIZE") {
        statusCode = 413;
    } else if (err instanceof SyntaxError && err.status === 400) {
        statusCode = 400;
    } else if (
        err.message.includes("Only PDF") ||
        err.message.includes("Unsupported file") ||
        err.message.includes("File content")
    ) {
        statusCode = 400;
    } else if (
        err.message.includes("page limit") ||
        err.message.includes("No readable text") ||
        err.message.includes("No pages")
    ) {
        statusCode = 422;
    }

    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal server error"
    });
});

const PORT = process.env.PORT || 5001;

// Start the HTTP server.
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});