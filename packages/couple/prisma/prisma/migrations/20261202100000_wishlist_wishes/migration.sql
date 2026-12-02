-- Decisions 0060 and 0061: the wishes of each partner, the secret claims, the wish labels and the outbox of wishlist.
-- CreateTable
CREATE TABLE "wishlist_wish_label" (
    "id" UUID NOT NULL,
    "couple_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "color" VARCHAR(20) NOT NULL,
    "version" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "wishlist_wish_label_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wishlist_wish" (
    "id" UUID NOT NULL,
    "couple_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "price_cents" INTEGER,
    "size" VARCHAR(40),
    "shoe_size" VARCHAR(40),
    "color" VARCHAR(40),
    "link" VARCHAR(2000),
    "note" VARCHAR(2000),
    "desire_level" VARCHAR(20) NOT NULL,
    "desire_rank" SMALLINT NOT NULL,
    "label_id" UUID,
    "status" VARCHAR(20) NOT NULL,
    "version" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "wishlist_wish_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wishlist_wish_claim" (
    "id" UUID NOT NULL,
    "couple_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "wish_id" UUID NOT NULL,
    "purchased" BOOLEAN NOT NULL DEFAULT false,
    "version" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "wishlist_wish_claim_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wishlist_event" (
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

    CONSTRAINT "wishlist_event_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "wishlist_wish_label_couple_id_created_at_idx" ON "wishlist_wish_label"("couple_id", "created_at");

-- CreateIndex
CREATE INDEX "wishlist_wish_couple_id_owner_id_desire_rank_created_at_idx" ON "wishlist_wish"("couple_id", "owner_id", "desire_rank", "created_at");

-- CreateIndex
CREATE INDEX "wishlist_wish_couple_id_label_id_idx" ON "wishlist_wish"("couple_id", "label_id");

-- CreateIndex
CREATE INDEX "wishlist_wish_claim_couple_id_owner_id_idx" ON "wishlist_wish_claim"("couple_id", "owner_id");

-- R7: one live claim per wish; a second « Je m'en occupe » at the same time is refused (409). Not modelled by Prisma.
CREATE UNIQUE INDEX "wishlist_wish_claim_couple_id_wish_id_key" ON "wishlist_wish_claim"("couple_id", "wish_id") WHERE "deleted_at" IS NULL;

-- CreateIndex
CREATE INDEX "wishlist_event_published_occurred_at_idx" ON "wishlist_event"("published", "occurred_at");

-- CreateIndex
CREATE UNIQUE INDEX "wishlist_event_aggregate_id_version_key" ON "wishlist_event"("aggregate_id", "version");

-- AddForeignKey
ALTER TABLE "wishlist_wish" ADD CONSTRAINT "wishlist_wish_label_id_fkey" FOREIGN KEY ("label_id") REFERENCES "wishlist_wish_label"("id") ON DELETE SET NULL ON UPDATE CASCADE;
