# Medical Report Analyzer

A web-based application that simplifies the understanding of medical reports through PDF text extraction, OCR-based processing, medical information analysis, and AI-assisted explanations.

## Overview

Medical reports often contain complex terminology, abbreviations, and numerical values that can be difficult for individuals without a medical background to understand.

**Medical Report Analyzer** aims to make this information more accessible by allowing users to upload medical reports in PDF format, extract their contents, view structured analysis, and obtain simplified explanations.

The application also maintains a history of previously uploaded reports and their associated results.

## Features

- **PDF Upload:** Upload medical reports in PDF format.
- **Digital PDF Extraction:** Extract machine-readable text from digitally generated PDFs.
- **OCR Processing:** Extract text from scanned PDF documents using Optical Character Recognition.
- **Medical Information Analysis:** Process extracted report information and display structured results.
- **AI-Assisted Explanations:** Generate simplified explanations of medical terminology and report content.
- **Report History:** Access previously uploaded reports and their associated results.

## Application Modules

| Module | Description |
|---|---|
| PDF Upload | Upload medical reports in PDF format. |
| Extraction | Extract report content using PDF parsing and OCR. |
| Analysis | Process and present extracted medical information. |
| Explanation | Generate simplified explanations using an AI-powered service. |
| History | View previously uploaded reports and their results. |

## Technology Stack

### Frontend
- React 19
- Vite 8
- JavaScript
- CSS
- Lucide React

### Backend
- Node.js
- Express.js
- JavaScript (ES Modules)
- Multer
- PDF-Parse
- Tesseract.js

### Database and ORM
- PostgreSQL
- Prisma ORM
- Supabase-related integration packages

## Architecture

The application follows a modular client-server architecture.

1. **Frontend:** Provides the user interface and application modules using React.
2. **Backend:** Handles API requests and coordinates document processing.
3. **Extraction Layer:** Performs digital PDF parsing and OCR-based text extraction.
4. **Processing Layer:** Handles cleaning, analysis, and explanation workflows.
5. **Database Layer:** Uses PostgreSQL and Prisma to manage report records and processing information.

## Project Structure

```text
medical-report-analyzer/
│
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── AnalysisView.jsx
│       │   ├── ExplanationView.jsx
│       │   ├── ExtractionView.jsx
│       │   ├── ReportDetail.jsx
│       │   ├── ReportList.jsx
│       │   ├── StatusBadge.jsx
│       │   └── UploadCard.jsx
│       ├── pages/
│       ├── services/
│       │   └── api.js
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
│
├── backend/
│   ├── components/
│   │   ├── analysis/
│   │   ├── cleaning/
│   │   ├── extraction/
│   │   ├── explaination/
│   │   └── storage/
│   ├── prisma/
│   │   └── schema.prisma
│   └── server.js
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- PostgreSQL

### 1. Clone the Repository

```bash
git clone https://github.com/Verazity29/medical-report-analyzer.git
cd medical-report-analyzer
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Install Backend Dependencies

Open another terminal:

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Configure the backend environment variables required by the application.

Create a `.env` file in the backend directory and provide the required database connection and service configuration values.

Do not commit API keys, passwords, or other sensitive credentials.

### 5. Start the Backend

From the backend directory:

```bash
npm run dev
```

### 6. Start the Frontend

From the frontend directory:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Route Groups

The backend exposes the following route groups:

| Route | Purpose |
|---|---|
| `/api/documents` | Document operations |
| `/api/reports` | Report management |
| `/api/cleaning` | Data cleaning |
| `/api/analysis` | Report analysis |
| `/api/explanation` | AI-assisted explanations |

## Project Demonstration

Watch the application demonstration below.


<video src="https://github.com/user-attachments/assets/d59733d3-e12a-4d2f-b667-6fafc6cd8726" controls width="100%"></video>

## Project Information

| Detail | Information |
|---|---|
| Project | Medical Report Analyzer |
| University | Bennett University |
| Department | School of Computer Science Engineering and Technology |
| Team Number | 24 |
| Project Duration | September 2026 – November 2026 |
| Project Mentor | Dr. Sarthak Mishra |

### Team Members

| Name | Enrollment Number |
|---|---|
| Rijul Arora | E23CSEU2117 |
| Gurlal Singh | E23CSEU2123 |
| Arjun Tiwari | E23CSEU2124 |

## Current Status

The application has been successfully implemented and runs in a local development environment. It has not been publicly deployed.

Testing has primarily been performed using synthetic PDF medical reports.

## Disclaimer

Medical Report Analyzer is intended for informational and educational purposes. Its explanations should not be considered a medical diagnosis or a substitute for professional medical advice, diagnosis, or treatment. Users should consult qualified healthcare professionals for medical decisions.

## License

No license has currently been specified for this project.
