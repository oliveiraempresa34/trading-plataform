-- Migration: Add SMTP Settings Table
-- Create SMTP Settings table for email configuration
CREATE TABLE IF NOT EXISTS "smtp_settings" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "host" TEXT NOT NULL,
  "port" INTEGER NOT NULL,
  "secure" BOOLEAN NOT NULL DEFAULT false,
  "username" TEXT NOT NULL,
  "password" TEXT NOT NULL,
  "fromEmail" TEXT NOT NULL,
  "fromName" TEXT NOT NULL,
  "isEnabled" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Add comment
COMMENT ON TABLE "smtp_settings" IS 'SMTP email configuration for Hostinger or other providers';
