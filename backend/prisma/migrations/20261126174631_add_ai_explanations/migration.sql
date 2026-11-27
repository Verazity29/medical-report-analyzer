-- AlterTable
ALTER TABLE "MedicalReport" ADD COLUMN     "aiExplanationData" JSONB,
ADD COLUMN     "explainedAt" TIMESTAMP(3),
ADD COLUMN     "explanationStatus" TEXT NOT NULL DEFAULT 'PENDING';
