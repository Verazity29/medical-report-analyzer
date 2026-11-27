-- AlterTable
ALTER TABLE "MedicalReport" ADD COLUMN     "medicalData" JSONB,
ADD COLUMN     "processingStatus" TEXT NOT NULL DEFAULT 'PENDING';
