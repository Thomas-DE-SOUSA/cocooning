-- Decisions 0066 and 0067: the gift ideas of each partner, private to their author, without outbox.
-- CreateTable
CREATE TABLE "wishlist_gift_idea" (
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
    "photo_id" UUID,
    "photo_content_type" VARCHAR(20),
    "planned" BOOLEAN NOT NULL,
    "purchased" BOOLEAN NOT NULL,
    "version" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "wishlist_gift_idea_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "wishlist_gift_idea_list_idx" ON "wishlist_gift_idea"("couple_id", "owner_id", "planned", "desire_rank", "created_at");
