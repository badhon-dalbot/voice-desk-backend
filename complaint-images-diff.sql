-- CreateTable
CREATE TABLE "complaint_images" (
    "image_id" BIGSERIAL NOT NULL,
    "complaint_id" BIGINT NOT NULL,
    "image_url" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "complaint_images_pkey" PRIMARY KEY ("image_id")
);

-- CreateIndex
CREATE INDEX "idx_complaint_images_complaint" ON "complaint_images"("complaint_id");

-- AddForeignKey
ALTER TABLE "complaint_images" ADD CONSTRAINT "complaint_images_complaint_id_fkey" FOREIGN KEY ("complaint_id") REFERENCES "complaints"("complaint_id") ON DELETE CASCADE ON UPDATE CASCADE;
