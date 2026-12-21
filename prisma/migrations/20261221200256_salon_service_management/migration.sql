DO $$
BEGIN
    CREATE TYPE "serviceStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'DELETED');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

CREATE TABLE IF NOT EXISTS "Service" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NOT NULL,
    "description" TEXT NOT NULL,
    "durationMinutes" INTEGER NOT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "compareAtPrice" DECIMAL(10,2),
    "status" "serviceStatus" NOT NULL DEFAULT 'ACTIVE',
    "category" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ServiceCategory" (
    "id" TEXT NOT NOT NULL,
    "name" TEXT NOT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServiceCategory_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ServiceCategory_name_key" ON "ServiceCategory"("name");
CREATE INDEX "ServiceCategory_isActive_idx" ON "ServiceCategory"("isActive");
CREATE INDEX "ServiceCategory_name_idx" ON "ServiceCategory"("name");

INSERT INTO "ServiceCategory" ("id", "name", "description", "isActive", "createdAt", "updatedAt")
SELECT
    md5("category")::uuid,
    "category",
    NULL,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "Service"
WHERE "category" IS NOT NULL
GROUP BY "category"
ON CONFLICT ("name") DO NOTHING;

ALTER TABLE "Service"
ADD COLUMN IF NOT EXISTS "categoryId" TEXT,
ADD COLUMN IF NOT EXISTS "imageUrl" TEXT;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'Service'
          AND column_name = 'category'
    ) THEN
        UPDATE "Service"
        SET "categoryId" = md5("category")::uuid
        WHERE "category" IS NOT NULL;
    END;
END
$$;

DROP INDEX IF EXISTS "Service_category_idx";
ALTER TABLE "Service" DROP COLUMN IF EXISTS "category";

ALTER TABLE "Service"
ADD CONSTRAINT "Service_categoryId_fkey"
FOREIGN KEY ("categoryId") REFERENCES "ServiceCategory"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "Service_status_idx" ON "Service"("status");
CREATE INDEX IF NOT EXISTS "Service_categoryId_idx" ON "Service"("categoryId");
CREATE INDEX IF NOT EXISTS "Service_name_idx" ON "Service"("name");

CREATE TABLE "ServiceStaff" (
    "serviceId" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ServiceStaff_pkey" PRIMARY KEY ("serviceId", "staffId")
);

CREATE INDEX "ServiceStaff_staffId_idx" ON "ServiceStaff"("staffId");

ALTER TABLE "ServiceStaff"
ADD CONSTRAINT "ServiceStaff_serviceId_fkey"
FOREIGN KEY ("serviceId") REFERENCES "Service"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ServiceStaff"
ADD CONSTRAINT "ServiceStaff_staffId_fkey"
FOREIGN KEY ("staffId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
