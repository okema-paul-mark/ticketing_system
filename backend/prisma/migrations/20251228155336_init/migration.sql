-- CreateTable
CREATE TABLE "hq_admins" (
    "id" BIGSERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hq_admins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organizers" (
    "id" BIGSERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "business_name" TEXT,
    "phone" TEXT,
    "status" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approved_at" TIMESTAMPTZ(6),
    "approved_by" BIGINT,

    CONSTRAINT "organizers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "hq_admins_email_key" ON "hq_admins"("email");

-- CreateIndex
CREATE UNIQUE INDEX "organizers_email_key" ON "organizers"("email");

-- CreateIndex
CREATE INDEX "idx_organizers_email" ON "organizers"("email");

-- CreateIndex
CREATE INDEX "idx_organizers_status" ON "organizers"("status");

-- AddForeignKey
ALTER TABLE "organizers" ADD CONSTRAINT "organizers_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "hq_admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;
