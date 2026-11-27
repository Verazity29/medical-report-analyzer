-- AlterTable
ALTER TABLE "MedicalReport" ADD COLUMN     "analysisData" JSONB,
ADD COLUMN     "analysisStatus" TEXT NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "analyzedAt" TIMESTAMP(3);
