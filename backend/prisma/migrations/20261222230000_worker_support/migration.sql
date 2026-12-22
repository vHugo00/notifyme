ALTER TYPE "Status" ADD VALUE 'PROCESSING' BEFORE 'SENT';

ALTER TABLE "user" RENAME COLUMN "updateAt" TO "updatedAt";
ALTER TABLE "user" ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP;

UPDATE "notification" SET "status" = 'FAILED' WHERE "status" = 'PENDING' AND "scheduledAt" < CURRENT_TIMESTAMP;

ALTER TABLE "notification" ADD COLUMN "publishedAt" TIMESTAMP(3);
ALTER TABLE "notification" ALTER COLUMN "status" SET DEFAULT 'PENDING';
ALTER TABLE "notification" ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX "notification_userId_idx" ON "notification"("userId");
CREATE INDEX "notification_status_scheduledAt_idx" ON "notification"("status", "scheduledAt");
