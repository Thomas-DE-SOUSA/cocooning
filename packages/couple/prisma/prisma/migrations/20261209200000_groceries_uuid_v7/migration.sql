-- Decision 0024: every identifier is a UUID v7. The seed of 20261209100000_groceries_groceries wrote gen_random_uuid()
-- (v4), which GroceryAisleId and GroceryProductId refuse on read. Rewrites every non-v7 id as a v7 built from the
-- clock and random bits; the foreign keys follow by ON UPDATE CASCADE. Idempotent: v7 ids are left alone.
UPDATE "grocery_aisle" SET "id" = (
    lpad(to_hex((extract(epoch FROM clock_timestamp()) * 1000)::bigint), 12, '0')
    || '7' || substr(md5(random()::text), 1, 3)
    || to_hex(8 + floor(random() * 4)::int) || substr(md5(random()::text), 1, 15)
)::uuid
WHERE substr("id"::text, 15, 1) <> '7';
UPDATE "grocery_product" SET "id" = (
    lpad(to_hex((extract(epoch FROM clock_timestamp()) * 1000)::bigint), 12, '0')
    || '7' || substr(md5(random()::text), 1, 3)
    || to_hex(8 + floor(random() * 4)::int) || substr(md5(random()::text), 1, 15)
)::uuid
WHERE substr("id"::text, 15, 1) <> '7';
UPDATE "grocery_missing_product" SET "id" = (
    lpad(to_hex((extract(epoch FROM clock_timestamp()) * 1000)::bigint), 12, '0')
    || '7' || substr(md5(random()::text), 1, 3)
    || to_hex(8 + floor(random() * 4)::int) || substr(md5(random()::text), 1, 15)
)::uuid
WHERE substr("id"::text, 15, 1) <> '7';
