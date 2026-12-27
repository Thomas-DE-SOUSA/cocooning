-- Decisions 0086 and 0087: a grocery list per home, seen and changed by both partners; « Chez nous » (HOME) goes away.
-- Each HOME row becomes a row of both partners' homes, with its mark; a product already missing in a home keeps its
-- first mark there (ON CONFLICT DO NOTHING on the old key). The ids are UUID v7 (decision 0024), as in
-- 20261209200000_groceries_uuid_v7. Then the rows carry only their partner: list_kind and its check go.
INSERT INTO "grocery_missing_product" ("id", "couple_id", "list_kind", "partner_id", "product_id", "marked_by", "marked_at")
SELECT (
        lpad(to_hex((extract(epoch FROM clock_timestamp()) * 1000)::bigint), 12, '0')
        || '7' || substr(md5(random()::text), 1, 3)
        || to_hex(8 + floor(random() * 4)::int) || substr(md5(random()::text), 1, 15)
    )::uuid,
    "home_row"."couple_id", 'MINE', "partner"."user_id", "home_row"."product_id", "home_row"."marked_by",
    "home_row"."marked_at"
FROM "grocery_missing_product" AS "home_row"
JOIN "couple_partner" AS "partner" ON "partner"."couple_id" = "home_row"."couple_id"
WHERE "home_row"."list_kind" = 'HOME'
ON CONFLICT ON CONSTRAINT "grocery_missing_product_key" DO NOTHING;

DELETE FROM "grocery_missing_product" WHERE "list_kind" = 'HOME';

ALTER TABLE "grocery_missing_product" DROP CONSTRAINT "grocery_missing_product_key";
ALTER TABLE "grocery_missing_product" DROP CONSTRAINT "grocery_missing_product_partner_check";
ALTER TABLE "grocery_missing_product" DROP COLUMN "list_kind";
ALTER TABLE "grocery_missing_product" ALTER COLUMN "partner_id" SET NOT NULL;

-- R2: one row per couple, home and product.
ALTER TABLE "grocery_missing_product" ADD CONSTRAINT "grocery_missing_product_key" UNIQUE ("couple_id", "partner_id", "product_id");
