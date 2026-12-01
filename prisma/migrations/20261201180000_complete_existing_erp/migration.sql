
-- 1. Add missing columns to existing User table
ALTER TABLE "User"
ADD COLUMN "jobTitle" TEXT DEFAULT 'مندوب توصيل';

ALTER TABLE "User"
ADD COLUMN "baseSalary" DOUBLE PRECISION NOT NULL DEFAULT 0;

ALTER TABLE "User"
ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;

-- 2. Add missing Report index
CREATE INDEX "Report_company_date_idx"
ON "Report"("company", "date");

-- 3. Create Vehicle table
CREATE TABLE "Vehicle" (
    "id" TEXT NOT NULL,
    "plateNumber" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "make" TEXT,
    "model" TEXT,
    "year" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'available',
    "monthlyRent" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "notes" TEXT,
    "assignedToId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
);

-- 4. Create Expense table
CREATE TABLE "Expense" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "paymentType" TEXT NOT NULL DEFAULT 'cash',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Expense_pkey" PRIMARY KEY ("id")
);

-- 5. Create Payroll table
CREATE TABLE "Payroll" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "baseSalary" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "bonus" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "deductions" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "netSalary" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Payroll_pkey" PRIMARY KEY ("id")
);

-- 6. Create indexes
CREATE UNIQUE INDEX "Vehicle_plateNumber_key"
ON "Vehicle"("plateNumber");

CREATE INDEX "Vehicle_status_idx"
ON "Vehicle"("status");

CREATE INDEX "Expense_date_category_idx"
ON "Expense"("date", "category");

CREATE UNIQUE INDEX "Payroll_userId_month_year_key"
ON "Payroll"("userId", "month", "year");

CREATE INDEX "Payroll_year_month_status_idx"
ON "Payroll"("year", "month", "status");

-- 7. Create relations
ALTER TABLE "Vehicle"
ADD CONSTRAINT "Vehicle_assignedToId_fkey"
FOREIGN KEY ("assignedToId")
REFERENCES "User"("id")
ON DELETE SET NULL
ON UPDATE CASCADE;

ALTER TABLE "Payroll"
ADD CONSTRAINT "Payroll_userId_fkey"
FOREIGN KEY ("userId")
REFERENCES "User"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;
