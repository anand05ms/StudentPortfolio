-- DropForeignKey
ALTER TABLE "public"."Feedback" DROP CONSTRAINT "Feedback_projectId_fkey";

-- AddForeignKey
ALTER TABLE "public"."Feedback" ADD CONSTRAINT "Feedback_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
