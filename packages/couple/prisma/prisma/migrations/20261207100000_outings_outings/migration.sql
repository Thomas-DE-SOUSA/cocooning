-- Decisions 0068 and 0069: the dates of the couple, their memories, their labels and the outbox of outings.
-- CreateTable
CREATE TABLE "outing_label" (
    "id" UUID NOT NULL,
    "couple_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "color" VARCHAR(20) NOT NULL,
    "kind" VARCHAR(20) NOT NULL,
    "version" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "outing_label_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outing" (
    "id" UUID NOT NULL,
    "couple_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "label_id" UUID NOT NULL,
    "address" VARCHAR(300),
    "country_code" VARCHAR(2),
    "area_kind" VARCHAR(20),
    "area_district" SMALLINT,
    "price_range" VARCHAR(20),
    "fixed_price_cents" INTEGER,
    "cuisine" VARCHAR(40),
    "link" VARCHAR(2000),
    "note" VARCHAR(2000),
    "visibility" VARCHAR(20) NOT NULL,
    "status" VARCHAR(20) NOT NULL,
    "version" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "outing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outing_memory" (
    "id" UUID NOT NULL,
    "couple_id" UUID NOT NULL,
    "outing_id" UUID NOT NULL,
    "day" DATE NOT NULL,
    "note" VARCHAR(500),
    "recorded_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "outing_memory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outing_event" (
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

    CONSTRAINT "outing_event_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "outing_label_couple_id_created_at_idx" ON "outing_label"("couple_id", "created_at");

-- R8: one live Restaurant per couple, never deleted; a second starter set written at the same time is refused (409).
-- Not modelled by Prisma.
CREATE UNIQUE INDEX "outing_label_couple_id_restaurant_key" ON "outing_label"("couple_id") WHERE "kind" = 'RESTAURANT' AND "deleted_at" IS NULL;

-- CreateIndex
CREATE INDEX "outing_couple_id_status_created_at_idx" ON "outing"("couple_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "outing_couple_id_label_id_idx" ON "outing"("couple_id", "label_id");

-- CreateIndex
CREATE INDEX "outing_memory_couple_id_outing_id_idx" ON "outing_memory"("couple_id", "outing_id");

-- CreateIndex
CREATE INDEX "outing_event_published_occurred_at_idx" ON "outing_event"("published", "occurred_at");

-- CreateIndex
CREATE UNIQUE INDEX "outing_event_aggregate_id_version_key" ON "outing_event"("aggregate_id", "version");

-- AddForeignKey
ALTER TABLE "outing" ADD CONSTRAINT "outing_label_id_fkey" FOREIGN KEY ("label_id") REFERENCES "outing_label"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outing_memory" ADD CONSTRAINT "outing_memory_outing_id_fkey" FOREIGN KEY ("outing_id") REFERENCES "outing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- R7, decision 0069: the starter labels of every couple already formed, the same five as STARTER_OUTING_LABELS of the
-- domain, owned by its first partner, one millisecond apart so that they list in this order. Idempotent: a couple that
-- has a label is skipped. Written without outbox rows: nothing reacts to a label. gen_random_uuid() only fills these
-- rows, never a column default (prisma.md rule 4).
INSERT INTO "outing_label" ("id", "couple_id", "owner_id", "name", "color", "kind", "version", "created_at", "updated_at", "deleted_at")
SELECT
    gen_random_uuid(),
    "couple"."id",
    "first_partner"."user_id",
    "starter"."name",
    "starter"."color",
    "starter"."kind",
    1,
    (now() AT TIME ZONE 'UTC') + "starter"."rank" * INTERVAL '1 millisecond',
    (now() AT TIME ZONE 'UTC') + "starter"."rank" * INTERVAL '1 millisecond',
    NULL
FROM "couple"
CROSS JOIN LATERAL (
    SELECT "couple_partner"."user_id" FROM "couple_partner"
    WHERE "couple_partner"."couple_id" = "couple"."id"
    ORDER BY "couple_partner"."joined_at", "couple_partner"."user_id"
    LIMIT 1
) AS "first_partner"
CROSS JOIN (VALUES
    (0, 'Restaurant', 'ROSE', 'RESTAURANT'),
    (1, 'Bar', 'PLUM', 'CUSTOM'),
    (2, 'Expo', 'SLATE', 'CUSTOM'),
    (3, 'Voyage', 'MINT', 'CUSTOM'),
    (4, 'Balade', 'SAGE', 'CUSTOM')
) AS "starter" ("rank", "name", "color", "kind")
WHERE "couple"."pairing_status" = 'PAIRED'
    AND "couple"."deleted_at" IS NULL
    AND NOT EXISTS (
        SELECT 1 FROM "outing_label" WHERE "outing_label"."couple_id" = "couple"."id"
    );
