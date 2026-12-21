-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "complaint_severity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "complaint_status" AS ENUM ('SUBMITTED', 'AI_ANALYSIS', 'ASSIGNED', 'RECEIVED', 'IN_PROGRESS', 'RESOLVED', 'CONFIRMED', 'REOPENED', 'NEEDS_REVIEW', 'REJECTED');

-- CreateTable
CREATE TABLE "categories" (
    "category_id" SERIAL NOT NULL,
    "category_name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("category_id")
);

-- CreateTable
CREATE TABLE "complaints" (
    "complaint_id" BIGSERIAL NOT NULL,
    "tracking_number" VARCHAR(30) NOT NULL,
    "citizen_id" BIGINT,
    "submitted_by" BIGINT NOT NULL,
    "category_id" INTEGER,
    "department_id" BIGINT,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT NOT NULL,
    "location_address" TEXT,
    "latitude" DECIMAL(10,7),
    "longitude" DECIMAL(10,7),
    "severity" "complaint_severity" DEFAULT 'MEDIUM',
    "urgency_score" DECIMAL(5,2),
    "status" "complaint_status" DEFAULT 'SUBMITTED',
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMPTZ(6),
    "input_type" VARCHAR(10) NOT NULL DEFAULT 'TEXT',
    "original_transcript" TEXT,
    "complainant_name" VARCHAR(100),
    "complainant_phone" VARCHAR(20),

    CONSTRAINT "complaints_pkey" PRIMARY KEY ("complaint_id")
);

-- CreateTable
CREATE TABLE "departments" (
    "department_id" BIGSERIAL NOT NULL,
    "department_name" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "contact_email" VARCHAR(150),
    "contact_phone" VARCHAR(20),
    "is_active" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "departments_pkey" PRIMARY KEY ("department_id")
);

-- CreateTable
CREATE TABLE "roles" (
    "role_id" SERIAL NOT NULL,
    "role_name" VARCHAR(30) NOT NULL,
    "description" VARCHAR(255),
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("role_id")
);

-- CreateTable
CREATE TABLE "users" (
    "user_id" BIGSERIAL NOT NULL,
    "role_id" INTEGER NOT NULL,
    "department_id" BIGINT,
    "full_name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(150) NOT NULL,
    "phone" VARCHAR(20),
    "password_hash" VARCHAR(255) NOT NULL,
    "address" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("user_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categories_category_name_key" ON "categories"("category_name");

-- CreateIndex
CREATE UNIQUE INDEX "complaints_tracking_number_key" ON "complaints"("tracking_number");

-- CreateIndex
CREATE INDEX "idx_complaints_category" ON "complaints"("category_id");

-- CreateIndex
CREATE INDEX "idx_complaints_citizen" ON "complaints"("citizen_id");

-- CreateIndex
CREATE INDEX "idx_complaints_created" ON "complaints"("created_at");

-- CreateIndex
CREATE INDEX "idx_complaints_department" ON "complaints"("department_id");

-- CreateIndex
CREATE INDEX "idx_complaints_location" ON "complaints"("latitude", "longitude");

-- CreateIndex
CREATE INDEX "idx_complaints_status" ON "complaints"("status");

-- CreateIndex
CREATE INDEX "idx_complaints_submitter" ON "complaints"("submitted_by");

-- CreateIndex
CREATE UNIQUE INDEX "departments_department_name_key" ON "departments"("department_name");

-- CreateIndex
CREATE UNIQUE INDEX "roles_role_name_key" ON "roles"("role_name");

-- CreateIndex
CREATE UNIQUE INDEX "idx_users_phone_unique" ON "users"("phone") WHERE (phone IS NOT NULL);

-- CreateIndex
CREATE INDEX "idx_users_department" ON "users"("department_id");

-- CreateIndex
CREATE INDEX "idx_users_role" ON "users"("role_id");

-- AddForeignKey
ALTER TABLE "complaints" ADD CONSTRAINT "fk_complaint_category" FOREIGN KEY ("category_id") REFERENCES "categories"("category_id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "complaints" ADD CONSTRAINT "fk_complaint_citizen" FOREIGN KEY ("citizen_id") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "complaints" ADD CONSTRAINT "fk_complaint_department" FOREIGN KEY ("department_id") REFERENCES "departments"("department_id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "complaints" ADD CONSTRAINT "fk_complaint_submitter" FOREIGN KEY ("submitted_by") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "fk_user_department" FOREIGN KEY ("department_id") REFERENCES "departments"("department_id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "fk_user_role" FOREIGN KEY ("role_id") REFERENCES "roles"("role_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- Preserve case-insensitive email uniqueness
CREATE UNIQUE INDEX "idx_users_email_unique"
ON "users" (lower("email"));

-- Preserve complaint check constraints
ALTER TABLE "complaints"
ADD CONSTRAINT "chk_complaints_input_type"
CHECK (input_type IN ('TEXT', 'VOICE'));

ALTER TABLE "complaints"
ADD CONSTRAINT "chk_latitude"
CHECK (latitude IS NULL OR (latitude >= -90 AND latitude <= 90));

ALTER TABLE "complaints"
ADD CONSTRAINT "chk_longitude"
CHECK (longitude IS NULL OR (longitude >= -180 AND longitude <= 180));

ALTER TABLE "complaints"
ADD CONSTRAINT "chk_urgency_score"
CHECK (urgency_score IS NULL OR (urgency_score >= 0 AND urgency_score <= 100));