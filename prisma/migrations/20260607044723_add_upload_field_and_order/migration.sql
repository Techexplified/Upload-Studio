-- CreateTable
CREATE TABLE "MerchantSettings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "email" TEXT,
    "language" TEXT NOT NULL DEFAULT 'en',
    "isOnboarded" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "UploadField" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isGlobal" BOOLEAN NOT NULL DEFAULT false,
    "linkedProductIds" TEXT,
    "condition" TEXT NOT NULL DEFAULT 'NO',
    "storageLocation" TEXT NOT NULL DEFAULT 'APP_STORAGE',
    "buttonLocation" TEXT NOT NULL DEFAULT 'PRODUCT_PAGE',
    "buttonName" TEXT,
    "displayTheme" TEXT NOT NULL DEFAULT 'DYNAMIC',
    "instructions" TEXT,
    "minFileSize" INTEGER,
    "maxFileSize" INTEGER NOT NULL DEFAULT 5,
    "fileTypes" TEXT NOT NULL DEFAULT 'JPG,PNG,PDF',
    "maxNoOfFiles" INTEGER NOT NULL DEFAULT 1,
    "filePreview" BOOLEAN NOT NULL DEFAULT true,
    "showPreviouslyUsed" BOOLEAN NOT NULL DEFAULT true,
    "fileSavesAs" TEXT NOT NULL DEFAULT 'PNG',
    "minWidth" INTEGER,
    "minHeight" INTEGER,
    "imageCropping" TEXT NOT NULL DEFAULT 'ALLOWED',
    "imageRotation" TEXT NOT NULL DEFAULT 'ALLOWED',
    "aiBackgroundRemover" TEXT,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "uploadFieldId" TEXT NOT NULL,
    "shopifyOrderId" TEXT NOT NULL,
    "customerName" TEXT,
    "customerEmail" TEXT,
    "amount" REAL,
    "fileUrl" TEXT,
    "fileType" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Order_uploadFieldId_fkey" FOREIGN KEY ("uploadFieldId") REFERENCES "UploadField" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "MerchantSettings_shop_key" ON "MerchantSettings"("shop");
