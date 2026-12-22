ALTER TYPE "Status" ADD VALUE 'PROCESSING' BEFORE 'SENT';

ALTER TABLE "user" RENAME COLUMN "updateAt" TO "updatedAt";
ALTER TABLE "user" ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "notification" ALTER COLUMN "status" SET DEFAULT 'PENDING';
ALTER TABLE "notification" ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX "notification_userId_idx" ON "notification"("userId");
CREATE INDEX "notification_status_scheduledAt_idx" ON "notification"("status", "scheduledAt");
