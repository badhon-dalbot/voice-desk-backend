-- CreateTable
CREATE TABLE "complaint_status_history" (
    "history_id" BIGSERIAL NOT NULL,
    "complaint_id" BIGINT NOT NULL,
    "changed_by" BIGINT,
    "previous_status" "complaint_status",
    "new_status" "complaint_status" NOT NULL,
    "note" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "complaint_status_history_pkey" PRIMARY KEY ("history_id")
);

-- CreateIndex
CREATE INDEX "idx_complaint_status_history_complaint" ON "complaint_status_history"("complaint_id", "created_at");

-- CreateIndex
CREATE INDEX "idx_complaint_status_history_actor" ON "complaint_status_history"("changed_by");

-- AddForeignKey
ALTER TABLE "complaint_status_history" ADD CONSTRAINT "complaint_status_history_complaint_id_fkey" FOREIGN KEY ("complaint_id") REFERENCES "complaints"("complaint_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "complaint_status_history" ADD CONSTRAINT "complaint_status_history_changed_by_fkey" FOREIGN KEY ("changed_by") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

