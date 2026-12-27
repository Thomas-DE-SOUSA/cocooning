import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import {
    type GroceryListKind,
    GroceryListKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    GROCERY_PRODUCT_MAX_COUNT,
    GROCERY_PRODUCT_NAME_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import type { GroceryAisle } from '../../domain/models/grocery-aisle.aggregate';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceryList } from '../../domain/value-objects/grocery-list.vo';
import { GroceriesTestContext } from '../../__tests__/fixtures/groceries-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    NOW,
    PARTNER_A,
    PARTNER_B,
    UNKNOWN_ID,
    idOf,
    metadataAt,
} from '../../__tests__/fixtures/groceries-test.data';

const { MINE, PARTNER } = GroceryListKindEnum;

describe('Feature: add a product to the couple (R5, R6)', () => {
    let ctx: GroceriesTestContext;
    let hygiene: GroceryAisle;

    beforeEach(() => {
        ctx = new GroceriesTestContext();
        hygiene = ctx.givenAisleOf(AS_A, 'Hygiène');
    });
    afterEach(() => GroceryAisleId.resetForTests());

    const create = (
        missingIn: GroceryListKind | null = PARTNER,
        {
            name = ' Déodorant ',
            aisleId = hygiene.id.getValue(),
            context = AS_B,
        } = {},
    ) =>
        ctx
            .createGroceryProductUseCase()
            .execute(context, { name, aisleId, missingIn });

    const expectNothingStored = (count = 0) => {
        expect(ctx.productRepository.storedSnapshots).toHaveLength(count);
        expect(ctx.missingProductRepository.storedRows).toEqual([]);
        expect(ctx.liveNotifier.changes).toEqual([]);
    };

    it('stores the product in its aisle, its name trimmed, and tells every list', async () => {
        await expect(create()).resolves.toEqual({
            productId: idOf(2),
            name: 'Déodorant',
            aisleId: hygiene.id.getValue(),
            updatedAt: NOW,
        });
        expect(ctx.productRepository.storedSnapshots).toEqual([
            {
                id: idOf(2),
                coupleId: COUPLE_ID,
                ownerId: PARTNER_B,
                name: 'Déodorant',
                normalizedName: 'deodorant',
                aisleId: hygiene.id.getValue(),
                version: 1,
                metadata: metadataAt(NOW),
            },
        ]);
        expect(ctx.liveNotifier.changes).toEqual([
            {
                coupleId: COUPLE_ID,
                list: null,
                productId: idOf(2),
                actorId: PARTNER_B,
            },
        ]);
        expect(ctx.unitOfWork.runCount).toBe(1);
    });

    it.each([
        [PARTNER, GroceryList.homeOf(PARTNER_A)],
        [MINE, GroceryList.homeOf(PARTNER_B)],
    ])('R6: makes it missing right away in %s', async (kind, list) => {
        await create(kind);
        expect(ctx.missingProductRepository.storedRows).toEqual([
            {
                coupleId: COUPLE_ID,
                list,
                productId: idOf(2),
                markedBy: PARTNER_B,
                markedAt: NOW,
            },
        ]);
    });

    it('R9: a product missing nowhere starts « on l’a » everywhere', async () => {
        await create(null);
        expect(ctx.missingProductRepository.storedRows).toEqual([]);
    });

    it('R6: refuses the name of a product of the couple, capitals and accents aside, and names it', async () => {
        const deo = ctx.givenProductOf(AS_A, hygiene, 'Déodorant');
        await expect(
            create(PARTNER, { name: ' DEODORANT ' }),
        ).rejects.toMatchObject({
            code: GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NAME_TAKEN,
            context: { productId: deo.id.getValue() },
        });
        expectNothingStored(1);
    });

    it('R5: the name of a product of another couple is free', async () => {
        const otherAisle = ctx.givenAisleOf(AS_STRANGER);
        ctx.givenProductOf(AS_STRANGER, otherAisle, 'Déodorant');
        await expect(create()).resolves.toMatchObject({ name: 'Déodorant' });
    });

    it.each([
        ['an empty name', '  '],
        ['a name too long', 'a'.repeat(GROCERY_PRODUCT_NAME_MAX_LENGTH + 1)],
    ])('R6: refuses %s', async (_label, name) => {
        await expect(create(PARTNER, { name })).rejects.toMatchObject({
            code: GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NAME_INVALID,
        });
        expectNothingStored();
    });

    it.each([
        ['an unknown aisle', UNKNOWN_ID],
        ['an aisle of another couple', 'stranger'],
    ])('R6: refuses %s', async (_label, aisleId) => {
        const id =
            aisleId === 'stranger'
                ? ctx.givenAisleOf(AS_STRANGER).id.getValue()
                : aisleId;
        await expect(create(PARTNER, { aisleId: id })).rejects.toMatchObject({
            code: GroceriesExceptionCodeEnum.GROCERY_AISLE_NOT_FOUND,
        });
        expectNothingStored();
    });

    describe('Scenario: the couple has GROCERY_PRODUCT_MAX_COUNT products', () => {
        const givenProducts = (count: number) =>
            Array.from({ length: count }, (_, index) =>
                ctx.givenProductOf(AS_A, hygiene, `Produit ${index}`),
            );

        it('accepts the last one allowed', async () => {
            givenProducts(GROCERY_PRODUCT_MAX_COUNT - 1);
            await create(null);
            expect(ctx.productRepository.storedSnapshots).toHaveLength(
                GROCERY_PRODUCT_MAX_COUNT,
            );
        });

        it('refuses one more', async () => {
            givenProducts(GROCERY_PRODUCT_MAX_COUNT);
            await expect(create()).rejects.toMatchObject({
                code: GroceriesExceptionCodeEnum.GROCERY_PRODUCT_LIMIT_REACHED,
                context: { max: GROCERY_PRODUCT_MAX_COUNT },
            });
            expectNothingStored(GROCERY_PRODUCT_MAX_COUNT);
        });
    });
});
