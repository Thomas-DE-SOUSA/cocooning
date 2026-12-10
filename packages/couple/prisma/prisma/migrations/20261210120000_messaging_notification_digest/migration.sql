-- CreateTable
CREATE TABLE "messaging_notification_digest" (
    "couple_id" UUID NOT NULL,
    "recipient_id" UUID NOT NULL,
    "key" VARCHAR(80) NOT NULL,
    "kind" VARCHAR(40) NOT NULL,
    "category" VARCHAR(20) NOT NULL,
    "title" VARCHAR(120),
    "path" VARCHAR(200) NOT NULL,
    "count" INTEGER NOT NULL,
    "names" JSONB NOT NULL,
    "last_gesture_at" TIMESTAMP(3) NOT NULL,
    "last_sent_at" TIMESTAMP(3),

    CONSTRAINT "messaging_notification_digest_pkey" PRIMARY KEY ("couple_id","recipient_id","key")
);
