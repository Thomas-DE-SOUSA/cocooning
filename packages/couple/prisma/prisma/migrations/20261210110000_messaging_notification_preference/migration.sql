-- CreateTable
CREATE TABLE "messaging_notification_preference" (
    "couple_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "category" VARCHAR(20) NOT NULL,
    "enabled" BOOLEAN NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "messaging_notification_preference_pkey" PRIMARY KEY ("couple_id","user_id","category")
);
