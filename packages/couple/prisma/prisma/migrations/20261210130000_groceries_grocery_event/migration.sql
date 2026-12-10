-- Decision 0081: the outbox of the groceries, read by the relay of messaging. It starts empty: no gesture of the past
-- is ever told.
-- CreateTable
CREATE TABLE "grocery_event" (
    "id" UUID NOT NULL,
    "couple_id" UUID NOT NULL,
    "aggregate_id" UUID NOT NULL,
    "event_name" VARCHAR(120) NOT NULL,
    "event_data" JSONB NOT NULL,
    "user_id" UUID NOT NULL,
    "occurred_at" TIMESTAMP(3) NOT NULL,
    "version" INTEGER NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "published_at" TIMESTAMP(3),

    CONSTRAINT "grocery_event_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "grocery_event_published_occurred_at_idx" ON "grocery_event"("published", "occurred_at");

-- CreateIndex
CREATE UNIQUE INDEX "grocery_event_aggregate_id_version_key" ON "grocery_event"("aggregate_id", "version");
