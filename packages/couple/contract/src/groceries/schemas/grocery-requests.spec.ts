import {
    GROCERY_AISLE_MAX_COUNT,
    GROCERY_AISLE_NAME_MAX_LENGTH,
    GROCERY_PRODUCT_NAME_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { CreateGroceryAisleRequestSchema } from './create-grocery-aisle.request';
import { CreateGroceryProductRequestSchema } from './create-grocery-product.request';
import { EditGroceryProductRequestSchema } from './edit-grocery-product.request';
import { GroceryAisleParamsRequestSchema } from './grocery-aisle-params.request';
import { GroceryListParamsRequestSchema } from './grocery-list-params.request';
import { GroceryMissingProductParamsRequestSchema } from './grocery-missing-product-params.request';
import { GroceryProductParamsRequestSchema } from './grocery-product-params.request';
import { RenameGroceryAisleRequestSchema } from './rename-grocery-aisle.request';
import { ReorderGroceryAislesRequestSchema } from './reorder-grocery-aisles.request';

const UUID = '01936b2e-7c4a-7000-8000-0000000000b1';
const OTHER_UUID = '01936b2e-7c4a-7000-8000-0000000000b2';
const PRODUCT = { name: 'Déodorant', aisleId: UUID };

describe('Feature: the product sent to create it (R6)', () => {
    it('accepts a name without its surrounding spaces, an aisle and the list where it is missing', () => {
        expect(
            CreateGroceryProductRequestSchema.parse({
                ...PRODUCT,
                name: ' Déodorant ',
                missingIn: 'MINE',
            }),
        ).toEqual({ ...PRODUCT, missingIn: 'MINE' });
    });

    it('accepts a product missing nowhere', () => {
        expect(
            CreateGroceryProductRequestSchema.safeParse({
                ...PRODUCT,
                missingIn: null,
            }).success,
        ).toBe(true);
    });

    it.each([
        ['an empty name', { name: '  ' }],
        [
            'a name too long',
            { name: 'a'.repeat(GROCERY_PRODUCT_NAME_MAX_LENGTH + 1) },
        ],
        ['no aisle', { aisleId: undefined }],
        ['an aisle that is not a UUID', { aisleId: 'conserves' }],
        ['an unknown list', { missingIn: 'THEIRS' }],
        ['a list left out', { missingIn: undefined }],
    ])('rejects %s', (_label, change) => {
        expect(
            CreateGroceryProductRequestSchema.safeParse({
                ...PRODUCT,
                missingIn: null,
                ...change,
            }).success,
        ).toBe(false);
    });
});

describe('Feature: the product sent to edit it (R7)', () => {
    it('accepts the longest name and an aisle', () => {
        const name = 'a'.repeat(GROCERY_PRODUCT_NAME_MAX_LENGTH);
        expect(
            EditGroceryProductRequestSchema.parse({ ...PRODUCT, name }),
        ).toEqual({ ...PRODUCT, name });
    });

    it('rejects a product without its aisle', () => {
        expect(
            EditGroceryProductRequestSchema.safeParse({ name: 'Déodorant' })
                .success,
        ).toBe(false);
    });
});

describe.each([
    ['create', CreateGroceryAisleRequestSchema],
    ['rename', RenameGroceryAisleRequestSchema],
])('Feature: the aisle name sent to %s it (R8)', (_action, schema) => {
    it('accepts a name without its surrounding spaces', () => {
        expect(schema.parse({ name: ' Conserves ' })).toEqual({
            name: 'Conserves',
        });
    });

    it('accepts the longest name', () => {
        const name = 'a'.repeat(GROCERY_AISLE_NAME_MAX_LENGTH);
        expect(schema.safeParse({ name }).success).toBe(true);
    });

    it.each([
        ['an empty name', ' '],
        ['a name too long', 'a'.repeat(GROCERY_AISLE_NAME_MAX_LENGTH + 1)],
    ])('rejects %s', (_label, name) => {
        expect(schema.safeParse({ name }).success).toBe(false);
    });
});

describe('Feature: the order of the aisles (R8)', () => {
    it('accepts every aisle once, in order', () => {
        expect(
            ReorderGroceryAislesRequestSchema.parse({
                aisleIds: [OTHER_UUID, UUID],
            }),
        ).toEqual({ aisleIds: [OTHER_UUID, UUID] });
    });

    it('accepts as many aisles as a couple may have', () => {
        const aisleIds = Array.from(
            { length: GROCERY_AISLE_MAX_COUNT },
            (_, index) =>
                `01936b2e-7c4a-7000-8000-${String(index).padStart(12, '0')}`,
        );
        expect(
            ReorderGroceryAislesRequestSchema.safeParse({ aisleIds }).success,
        ).toBe(true);
    });

    it.each([
        ['no aisle', []],
        ['an aisle twice', [UUID, UUID]],
        ['an identifier that is not a UUID', ['conserves']],
        [
            'more aisles than a couple may have',
            Array.from({ length: GROCERY_AISLE_MAX_COUNT + 1 }, () => UUID),
        ],
    ])('rejects %s', (_label, aisleIds) => {
        expect(
            ReorderGroceryAislesRequestSchema.safeParse({ aisleIds }).success,
        ).toBe(false);
    });
});

describe('Feature: the list, product or aisle named in a route', () => {
    it('accepts a kind of list and UUIDs', () => {
        expect(
            GroceryListParamsRequestSchema.parse({ kind: 'PARTNER' }),
        ).toEqual({ kind: 'PARTNER' });
        expect(
            GroceryMissingProductParamsRequestSchema.parse({
                kind: 'MINE',
                productId: UUID,
            }),
        ).toEqual({ kind: 'MINE', productId: UUID });
        expect(
            GroceryProductParamsRequestSchema.parse({ productId: UUID }),
        ).toEqual({ productId: UUID });
        expect(
            GroceryAisleParamsRequestSchema.parse({ aisleId: UUID }),
        ).toEqual({ aisleId: UUID });
    });

    it.each([['HOME'], ['partner'], ['THEIRS'], ['']])(
        'rejects the list %p',
        (kind) => {
            expect(
                GroceryListParamsRequestSchema.safeParse({ kind }).success,
            ).toBe(false);
        },
    );

    it.each([['order'], ['']])('rejects the identifier %p', (id) => {
        expect(
            GroceryAisleParamsRequestSchema.safeParse({ aisleId: id }).success,
        ).toBe(false);
        expect(
            GroceryMissingProductParamsRequestSchema.safeParse({
                kind: 'PARTNER',
                productId: id,
            }).success,
        ).toBe(false);
    });
});
