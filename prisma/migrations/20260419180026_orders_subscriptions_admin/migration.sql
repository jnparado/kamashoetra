-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "serviceKind" TEXT NOT NULL,
    "billingModel" TEXT NOT NULL,
    "shoeType" TEXT,
    "addOnsJson" TEXT NOT NULL DEFAULT '[]',
    "basePriceCents" INTEGER NOT NULL,
    "addOnsPriceCents" INTEGER NOT NULL,
    "subscriptionDiscountCents" INTEGER NOT NULL DEFAULT 0,
    "totalCents" INTEGER NOT NULL,
    "deliveryMethod" TEXT NOT NULL,
    "pudoLockerId" TEXT,
    "pudoLockerName" TEXT,
    "pudoLockerAddress" TEXT,
    "pudoLat" REAL,
    "pudoLng" REAL,
    "storeDropOffLocation" TEXT,
    "status" TEXT NOT NULL DEFAULT 'AWAITING_PAYMENT',
    "estimatedCompletionAt" DATETIME,
    "assignedStaffName" TEXT,
    "yocoTransactionId" TEXT,
    "paidAt" DATETIME,
    "pudoQrPayload" TEXT,
    "pudoPin" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Subscription" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "monthlyPriceCents" INTEGER NOT NULL,
    "nextBillingAt" DATETIME,
    "cancelledAt" DATETIME,
    "yocoSubscriptionRef" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SupportTicket" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'open',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SupportTicket_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT,
    "phone" TEXT,
    "addressLine1" TEXT,
    "addressLine2" TEXT,
    "city" TEXT,
    "postalCode" TEXT,
    "country" TEXT DEFAULT 'ZA',
    "paymentPreference" TEXT,
    "yocoPaymentMethodId" TEXT,
    "isAdmin" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("addressLine1", "addressLine2", "city", "country", "createdAt", "email", "id", "name", "passwordHash", "paymentPreference", "phone", "postalCode", "updatedAt", "yocoPaymentMethodId") SELECT "addressLine1", "addressLine2", "city", "country", "createdAt", "email", "id", "name", "passwordHash", "paymentPreference", "phone", "postalCode", "updatedAt", "yocoPaymentMethodId" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Subscription_userId_key" ON "Subscription"("userId");
