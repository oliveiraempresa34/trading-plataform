-- Migration: Add Subscription System
-- Add subscription enums
CREATE TYPE "SubscriptionTier" AS ENUM ('STARTER', 'PRO', 'BUSINESS');
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'CANCELLED', 'PAST_DUE', 'EXPIRED', 'TRIAL');
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED');

-- Add subscription fields to users table
ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "subscriptionTier" "SubscriptionTier" NOT NULL DEFAULT 'STARTER',
  ADD COLUMN IF NOT EXISTS "subscriptionStatus" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE';

-- Create index on subscription tier
CREATE INDEX IF NOT EXISTS "users_subscriptionTier_idx" ON "users"("subscriptionTier");

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS "subscriptions" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "tier" "SubscriptionTier" NOT NULL,
  "status" "SubscriptionStatus" NOT NULL,
  "price" DECIMAL(10,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "billingCycle" TEXT NOT NULL DEFAULT 'monthly',
  "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endDate" TIMESTAMP(3),
  "renewalDate" TIMESTAMP(3),
  "cancelledAt" TIMESTAMP(3),
  "stripeSubscriptionId" TEXT UNIQUE,
  "stripeCustomerId" TEXT,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "subscriptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create indexes for subscriptions
CREATE INDEX IF NOT EXISTS "subscriptions_userId_idx" ON "subscriptions"("userId");
CREATE INDEX IF NOT EXISTS "subscriptions_status_idx" ON "subscriptions"("status");
CREATE INDEX IF NOT EXISTS "subscriptions_tier_idx" ON "subscriptions"("tier");

-- Create payments table
CREATE TABLE IF NOT EXISTS "payments" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "amount" DECIMAL(10,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "status" "PaymentStatus" NOT NULL,
  "paymentMethod" TEXT,
  "subscriptionTier" "SubscriptionTier" NOT NULL,
  "stripePaymentIntentId" TEXT UNIQUE,
  "stripeChargeId" TEXT,
  "receiptUrl" TEXT,
  "invoiceUrl" TEXT,
  "description" TEXT,
  "metadata" JSONB,
  "paidAt" TIMESTAMP(3),
  "failedAt" TIMESTAMP(3),
  "refundedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "payments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create indexes for payments
CREATE INDEX IF NOT EXISTS "payments_userId_idx" ON "payments"("userId");
CREATE INDEX IF NOT EXISTS "payments_status_idx" ON "payments"("status");
CREATE INDEX IF NOT EXISTS "payments_subscriptionTier_idx" ON "payments"("subscriptionTier");

-- Create plan_features table
CREATE TABLE IF NOT EXISTS "plan_features" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "tier" "SubscriptionTier" NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "price" DECIMAL(10,2) NOT NULL,
  "yearlyPrice" DECIMAL(10,2),
  "maxWatchlists" INTEGER NOT NULL DEFAULT -1,
  "maxChartLayouts" INTEGER NOT NULL DEFAULT -1,
  "maxAlerts" INTEGER NOT NULL DEFAULT -1,
  "maxScreenerFilters" INTEGER NOT NULL DEFAULT -1,
  "advancedIndicators" BOOLEAN NOT NULL DEFAULT false,
  "patternDetection" BOOLEAN NOT NULL DEFAULT false,
  "priceAlerts" BOOLEAN NOT NULL DEFAULT false,
  "emailNotifications" BOOLEAN NOT NULL DEFAULT false,
  "prioritySupport" BOOLEAN NOT NULL DEFAULT false,
  "customRoles" BOOLEAN NOT NULL DEFAULT false,
  "apiAccess" BOOLEAN NOT NULL DEFAULT false,
  "advancedReporting" BOOLEAN NOT NULL DEFAULT false,
  "dedicatedManager" BOOLEAN NOT NULL DEFAULT false,
  "ssoEnabled" BOOLEAN NOT NULL DEFAULT false,
  "features" TEXT[],
  "description" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Insert default plan features
INSERT INTO "plan_features" ("id", "tier", "name", "price", "yearlyPrice", "maxWatchlists", "maxChartLayouts", "maxAlerts", "maxScreenerFilters", "advancedIndicators", "patternDetection", "priceAlerts", "emailNotifications", "prioritySupport", "customRoles", "apiAccess", "advancedReporting", "dedicatedManager", "ssoEnabled", "features", "description", "isActive", "createdAt", "updatedAt")
VALUES
  (
    gen_random_uuid()::text,
    'STARTER',
    'Starter',
    0,
    0,
    3,
    3,
    5,
    2,
    false,
    false,
    true,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    ARRAY['Real-time market data', 'Basic charting tools', '3 watchlists', '3 saved layouts', '5 price alerts', 'Basic technical indicators', 'Market news feed'],
    'For individuals or small teams getting started with crypto trading.',
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid()::text,
    'PRO',
    'Pro',
    24,
    240,
    10,
    10,
    25,
    10,
    true,
    true,
    true,
    true,
    true,
    false,
    true,
    false,
    false,
    false,
    ARRAY['Everything in Starter', '10 watchlists', '10 saved layouts', '25 price alerts', 'Advanced technical indicators (26+)', 'AI pattern detection', 'Email notifications', 'Priority support', 'API access', 'Advanced chart tools', 'Custom screener filters'],
    'For growing traders that need advanced tools and insights.',
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid()::text,
    'BUSINESS',
    'Business',
    112,
    1120,
    -1,
    -1,
    -1,
    -1,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    ARRAY['Everything in Pro', 'Unlimited watchlists', 'Unlimited layouts', 'Unlimited alerts', 'Custom roles & SSO', 'Advanced reporting', 'Audit logs', 'Dedicated success manager', 'Uptime SLA', 'Premium API limits', 'White-label options'],
    'For professional traders and institutions with compliance needs.',
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  );

-- Add comments
COMMENT ON TABLE "subscriptions" IS 'User subscription history and billing information';
COMMENT ON TABLE "payments" IS 'Payment transaction records';
COMMENT ON TABLE "plan_features" IS 'Subscription plan features and limits configuration';
