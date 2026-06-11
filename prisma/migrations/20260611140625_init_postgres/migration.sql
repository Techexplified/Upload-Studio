-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "isOnline" BOOLEAN NOT NULL DEFAULT false,
    "scope" TEXT,
    "expires" TIMESTAMP(3),
    "accessToken" TEXT NOT NULL,
    "userId" BIGINT,
    "firstName" TEXT,
    "lastName" TEXT,
    "email" TEXT,
    "accountOwner" BOOLEAN NOT NULL DEFAULT false,
    "locale" TEXT,
    "collaborator" BOOLEAN DEFAULT false,
    "emailVerified" BOOLEAN DEFAULT false,
    "refreshToken" TEXT,
    "refreshTokenExpires" TIMESTAMP(3),

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MerchantSettings" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "email" TEXT,
    "language" TEXT NOT NULL DEFAULT 'en',
    "isOnboarded" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MerchantSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UploadField" (
    "id" TEXT NOT NULL,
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
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UploadField_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "uploadFieldId" TEXT NOT NULL,
    "shopifyOrderId" TEXT NOT NULL,
    "customerName" TEXT,
    "customerEmail" TEXT,
    "amount" DOUBLE PRECISION,
    "fileUrl" TEXT,
    "fileType" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PendingUpload" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "uploadFieldId" TEXT,
    "fileUrl" TEXT NOT NULL,
    "fileType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PendingUpload_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MerchantSettings_shop_key" ON "MerchantSettings"("shop");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_uploadFieldId_fkey" FOREIGN KEY ("uploadFieldId") REFERENCES "UploadField"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
