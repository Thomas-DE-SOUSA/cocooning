import type {
    GroceryAisleListResponse,
    GroceryAisleResponse,
    GroceryListResponse,
    GroceryListSummaryResponse,
    GroceryProductResponse,
} from '@cocooning/couple-contract/groceries';
import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';

export const A_GROCERY_PARTNER_ID = '01936b2e-7c4a-7000-8000-000000000a01';
export const THE_OTHER_GROCERY_PARTNER_ID =
    '01936b2e-7c4a-7000-8000-000000000a02';

export const A_FRESH_GROCERY_AISLE: GroceryAisleResponse = {
    aisleId: '01936b2e-7c4a-7000-8000-000000000c01',
    name: 'Produits frais',
    position: 0,
    updatedAt: '2026-12-09T08:00:00.000Z',
};

export const A_HYGIENE_GROCERY_AISLE: GroceryAisleResponse = {
    aisleId: '01936b2e-7c4a-7000-8000-000000000c02',
    name: 'Hygiène',
    position: 1,
    updatedAt: '2026-12-09T08:00:00.001Z',
};

export const A_GROCERY_AISLE_LIST: GroceryAisleListResponse = {
    items: [A_FRESH_GROCERY_AISLE, A_HYGIENE_GROCERY_AISLE],
};

export const A_GROCERY_PRODUCT: GroceryProductResponse = {
    productId: '01936b2e-7c4a-7000-8000-000000000d01',
    name: 'Œufs',
    aisleId: A_FRESH_GROCERY_AISLE.aisleId,
    updatedAt: '2026-12-09T08:00:00.000Z',
};

const MISSING = {
    missing: true,
    markedBy: A_GROCERY_PARTNER_ID,
    markedAt: '2026-12-09T09:00:00.000Z',
};
const WE_HAVE_IT = { missing: false, markedBy: null, markedAt: null };

// « Chez mon âme sœur »: eggs and milk missing in the fresh aisle, everything there in hygiene.
export const A_PARTNER_GROCERY_LIST: GroceryListResponse = {
    kind: GroceryListKindEnum.PARTNER,
    missingCount: 2,
    aisles: [
        {
            aisleId: A_FRESH_GROCERY_AISLE.aisleId,
            name: A_FRESH_GROCERY_AISLE.name,
            missingCount: 2,
            products: [
                { productId: 'p-beurre', name: 'Beurre', ...WE_HAVE_IT },
                { productId: 'p-lait', name: 'Lait', ...MISSING },
                {
                    productId: A_GROCERY_PRODUCT.productId,
                    name: 'Œufs',
                    ...MISSING,
                },
            ],
        },
        {
            aisleId: A_HYGIENE_GROCERY_AISLE.aisleId,
            name: A_HYGIENE_GROCERY_AISLE.name,
            missingCount: 0,
            products: [
                { productId: 'p-deodorant', name: 'Déodorant', ...WE_HAVE_IT },
                { productId: 'p-gel', name: 'Gel douche', ...WE_HAVE_IT },
            ],
        },
    ],
};

export const A_GROCERY_LIST_SUMMARY: GroceryListSummaryResponse = {
    items: [
        { kind: GroceryListKindEnum.MINE, missingCount: 0 },
        { kind: GroceryListKindEnum.PARTNER, missingCount: 2 },
    ],
};
