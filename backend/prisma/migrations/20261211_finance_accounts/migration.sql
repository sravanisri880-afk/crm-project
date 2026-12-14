-- CreateTable
CREATE TABLE "chart_accounts" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "parentId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chart_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "chart_accounts_code_key" ON "chart_accounts"("code");

-- CreateIndex
CREATE INDEX "chart_accounts_parentId_idx" ON "chart_accounts"("parentId");

-- CreateIndex
CREATE INDEX "chart_accounts_type_idx" ON "chart_accounts"("type");

-- CreateIndex
CREATE INDEX "chart_accounts_status_idx" ON "chart_accounts"("status");

-- AddForeignKey
ALTER TABLE "chart_accounts"
ADD CONSTRAINT "chart_accounts_parentId_fkey"
FOREIGN KEY ("parentId") REFERENCES "chart_accounts"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
