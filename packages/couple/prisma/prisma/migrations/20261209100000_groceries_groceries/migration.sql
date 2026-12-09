-- Decision 0078: the groceries of the couple, their aisles, products and rows « il manque », and the starter set.
-- CreateTable
CREATE TABLE "grocery_aisle" (
    "id" UUID NOT NULL,
    "couple_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "name" VARCHAR(40) NOT NULL,
    "position" INTEGER NOT NULL,
    "version" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "grocery_aisle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grocery_product" (
    "id" UUID NOT NULL,
    "couple_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "name" VARCHAR(40) NOT NULL,
    "normalized_name" VARCHAR(80) NOT NULL,
    "aisle_id" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "grocery_product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grocery_missing_product" (
    "id" UUID NOT NULL,
    "couple_id" UUID NOT NULL,
    "list_kind" VARCHAR(20) NOT NULL,
    "partner_id" UUID,
    "product_id" UUID NOT NULL,
    "marked_by" UUID NOT NULL,
    "marked_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "grocery_missing_product_pkey" PRIMARY KEY ("id"),
    -- R1: HOME belongs to the couple, MINE to one partner. Not modelled by Prisma.
    CONSTRAINT "grocery_missing_product_partner_check" CHECK (
        ("list_kind" = 'HOME' AND "partner_id" IS NULL) OR ("list_kind" = 'MINE' AND "partner_id" IS NOT NULL)
    ),
    -- R2: one row per couple, list, partner and product. NULLS NOT DISTINCT (Postgres 15+): the HOME rows, whose
    -- partner is NULL, collide too, so « il manque » twice in « Chez nous » stays one row. Not modelled by Prisma.
    CONSTRAINT "grocery_missing_product_key" UNIQUE NULLS NOT DISTINCT ("couple_id", "list_kind", "partner_id", "product_id")
);

-- CreateIndex
CREATE INDEX "grocery_aisle_couple_id_position_idx" ON "grocery_aisle"("couple_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "grocery_product_couple_id_normalized_name_key" ON "grocery_product"("couple_id", "normalized_name");

-- CreateIndex
CREATE INDEX "grocery_product_couple_id_aisle_id_idx" ON "grocery_product"("couple_id", "aisle_id");

-- CreateIndex
CREATE INDEX "grocery_missing_product_couple_id_product_id_idx" ON "grocery_missing_product"("couple_id", "product_id");

-- AddForeignKey
ALTER TABLE "grocery_product" ADD CONSTRAINT "grocery_product_aisle_id_fkey" FOREIGN KEY ("aisle_id") REFERENCES "grocery_aisle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grocery_missing_product" ADD CONSTRAINT "grocery_missing_product_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "grocery_product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- R9, decision 0078: the starter aisles and products of every couple already formed, the same as STARTER_GROCERY_AISLES
-- of the domain, owned by its first partner; the reduced names are those of normalizeGroceryName. Idempotent: a couple
-- that has an aisle is skipped. No row « il manque »: everything starts « on l'a ». gen_random_uuid() only fills these
-- rows, never a column default (prisma.md rule 4).
WITH "starter_aisle" ("position", "name") AS (VALUES
    (0, 'Fruits et légumes'),
    (1, 'Viandes et poissons'),
    (2, 'Produits frais'),
    (3, 'Féculents'),
    (4, 'Conserves'),
    (5, 'Épicerie'),
    (6, 'Boissons'),
    (7, 'Surgelés'),
    (8, 'Hygiène'),
    (9, 'Entretien')
), "starter_product" ("aisle_position", "name", "normalized_name") AS (VALUES
    (0, 'Bananes', 'bananes'),
    (0, 'Pommes', 'pommes'),
    (0, 'Citrons', 'citrons'),
    (0, 'Tomates', 'tomates'),
    (0, 'Salade', 'salade'),
    (0, 'Carottes', 'carottes'),
    (0, 'Courgettes', 'courgettes'),
    (0, 'Oignons', 'oignons'),
    (0, 'Ail', 'ail'),
    (0, 'Pommes de terre', 'pommes de terre'),
    (0, 'Avocats', 'avocats'),
    (1, 'Poulet', 'poulet'),
    (1, 'Steaks hachés', 'steaks haches'),
    (1, 'Jambon', 'jambon'),
    (1, 'Lardons', 'lardons'),
    (1, 'Saumon', 'saumon'),
    (1, 'Thon frais', 'thon frais'),
    (1, 'Saucisses', 'saucisses'),
    (2, 'Lait', 'lait'),
    (2, 'Œufs', 'œufs'),
    (2, 'Beurre', 'beurre'),
    (2, 'Crème fraîche', 'creme fraiche'),
    (2, 'Yaourts', 'yaourts'),
    (2, 'Fromage râpé', 'fromage rape'),
    (2, 'Emmental', 'emmental'),
    (2, 'Mozzarella', 'mozzarella'),
    (2, 'Jus d''orange', 'jus d''orange'),
    (3, 'Pâtes', 'pates'),
    (3, 'Riz', 'riz'),
    (3, 'Semoule', 'semoule'),
    (3, 'Lentilles', 'lentilles'),
    (3, 'Pain de mie', 'pain de mie'),
    (3, 'Farine', 'farine'),
    (4, 'Thon en boîte', 'thon en boite'),
    (4, 'Tomates pelées', 'tomates pelees'),
    (4, 'Maïs', 'mais'),
    (4, 'Pois chiches', 'pois chiches'),
    (4, 'Haricots rouges', 'haricots rouges'),
    (4, 'Sauce tomate', 'sauce tomate'),
    (5, 'Huile d''olive', 'huile d''olive'),
    (5, 'Vinaigre', 'vinaigre'),
    (5, 'Sel', 'sel'),
    (5, 'Poivre', 'poivre'),
    (5, 'Sucre', 'sucre'),
    (5, 'Café', 'cafe'),
    (5, 'Thé', 'the'),
    (5, 'Céréales', 'cereales'),
    (5, 'Confiture', 'confiture'),
    (5, 'Moutarde', 'moutarde'),
    (5, 'Biscuits', 'biscuits'),
    (5, 'Chocolat', 'chocolat'),
    (6, 'Eau plate', 'eau plate'),
    (6, 'Eau gazeuse', 'eau gazeuse'),
    (6, 'Jus de fruits', 'jus de fruits'),
    (6, 'Sirop', 'sirop'),
    (6, 'Bière', 'biere'),
    (6, 'Vin', 'vin'),
    (7, 'Légumes surgelés', 'legumes surgeles'),
    (7, 'Frites', 'frites'),
    (7, 'Pizza', 'pizza'),
    (7, 'Poisson pané', 'poisson pane'),
    (7, 'Glaces', 'glaces'),
    (8, 'Déodorant', 'deodorant'),
    (8, 'Gel douche', 'gel douche'),
    (8, 'Shampoing', 'shampoing'),
    (8, 'Dentifrice', 'dentifrice'),
    (8, 'Brosses à dents', 'brosses a dents'),
    (8, 'Papier toilette', 'papier toilette'),
    (8, 'Mouchoirs', 'mouchoirs'),
    (8, 'Coton-tiges', 'coton-tiges'),
    (8, 'Lingettes', 'lingettes'),
    (9, 'Liquide vaisselle', 'liquide vaisselle'),
    (9, 'Pastilles lave-vaisselle', 'pastilles lave-vaisselle'),
    (9, 'Lessive', 'lessive'),
    (9, 'Adoucissant', 'adoucissant'),
    (9, 'Éponges', 'eponges'),
    (9, 'Essuie-tout', 'essuie-tout'),
    (9, 'Sacs poubelle', 'sacs poubelle'),
    (9, 'Nettoyant multi-surfaces', 'nettoyant multi-surfaces')
), "formed_couple" AS (
    SELECT "couple"."id" AS "couple_id", "first_partner"."user_id" AS "owner_id"
    FROM "couple"
    CROSS JOIN LATERAL (
        SELECT "couple_partner"."user_id" FROM "couple_partner"
        WHERE "couple_partner"."couple_id" = "couple"."id"
        ORDER BY "couple_partner"."joined_at", "couple_partner"."user_id"
        LIMIT 1
    ) AS "first_partner"
    WHERE "couple"."pairing_status" = 'PAIRED'
        AND "couple"."deleted_at" IS NULL
        AND NOT EXISTS (
            SELECT 1 FROM "grocery_aisle" WHERE "grocery_aisle"."couple_id" = "couple"."id"
        )
), "created_aisle" AS (
    INSERT INTO "grocery_aisle" ("id", "couple_id", "owner_id", "name", "position", "version", "created_at", "updated_at")
    SELECT gen_random_uuid(), "formed_couple"."couple_id", "formed_couple"."owner_id", "starter_aisle"."name",
        "starter_aisle"."position", 1, now() AT TIME ZONE 'UTC', now() AT TIME ZONE 'UTC'
    FROM "formed_couple" CROSS JOIN "starter_aisle"
    RETURNING "id", "couple_id", "owner_id", "position"
)
INSERT INTO "grocery_product" ("id", "couple_id", "owner_id", "name", "normalized_name", "aisle_id", "version", "created_at", "updated_at")
SELECT gen_random_uuid(), "created_aisle"."couple_id", "created_aisle"."owner_id", "starter_product"."name",
    "starter_product"."normalized_name", "created_aisle"."id", 1, now() AT TIME ZONE 'UTC', now() AT TIME ZONE 'UTC'
FROM "created_aisle"
JOIN "starter_product" ON "starter_product"."aisle_position" = "created_aisle"."position";
