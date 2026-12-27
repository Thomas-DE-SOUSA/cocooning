import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import type { GroceryAisle } from '../../domain/models/grocery-aisle.aggregate';
import type { GroceryProduct } from '../../domain/models/grocery-product.aggregate';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceriesTestContext } from '../../__tests__/fixtures/groceries-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    LATER,
    NOW,
    PARTNER_A,
    PARTNER_B,
    UNKNOWN_ID,
    metadataAt,
} from '../../__tests__/fixtures/groceries-test.data';

describe('Feature: rename a product or move it to another aisle (R7)', () => {
    let ctx: GroceriesTestContext;
    let canned: GroceryAisle;
    let fresh: GroceryAisle;
    let tuna: GroceryProduct;

    beforeEach(() => {
        ctx = new GroceriesTestContext();
        canned = ctx.givenAisleOf(AS_A, 'Conserves');
        fresh = ctx.givenAisleOf(AS_A, 'Produits frais');
        tuna = ctx.givenProductOf(AS_A, canned, 'Thon');
        ctx.dateTimeProvider.setNow(LATER);
    });
    afterEach(() => GroceryAisleId.resetForTests());

    const edit = (
        name = ' Thon frais ',
        aisleId = fresh.id.getValue(),
        context = AS_B,
        productId = tuna.id.getValue(),
    ) =>
        ctx
            .editGroceryProductUseCase()
            .execute(context, { productId, name, aisleId });

    it('renames and moves it in one edit, keeps it missing, and tells every list', async () => {
        await ctx.givenMissing(AS_A, GroceryListKindEnum.PARTNER, tuna);
        await expect(edit()).resolves.toEqual({
            productId: tuna.id.getValue(),
            name: 'Thon frais',
            aisleId: fresh.id.getValue(),
            updatedAt: LATER,
        });
        expect(ctx.productRepository.storedSnapshots).toEqual([
            {
                id: tuna.id.getValue(),
                coupleId: COUPLE_ID,
                ownerId: PARTNER_A,
                name: 'Thon frais',
                normalizedName: 'thon frais',
                aisleId: fresh.id.getValue(),
                version: 2,
                metadata: metadataAt(NOW, LATER),
            },
        ]);
        expect(ctx.missingProductRepository.storedRows).toHaveLength(1);
        expect(ctx.liveNotifier.changes).toEqual([
            {
                coupleId: COUPLE_ID,
                list: null,
                productId: tuna.id.getValue(),
                actorId: PARTNER_B,
            },
        ]);
    });

    it('R6: keeps its own name with other capitals', async () => {
        await expect(edit('THON', canned.id.getValue())).resolves.toMatchObject(
            {
                name: 'THON',
            },
        );
    });

    it('R6: refuses the name of another product of the couple', async () => {
        const corn = ctx.givenProductOf(AS_A, canned, 'Maïs');
        await expect(edit('mais')).rejects.toMatchObject({
            code: GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NAME_TAKEN,
            context: { productId: corn.id.getValue() },
        });
        expect(ctx.liveNotifier.changes).toEqual([]);
    });

    it.each([
        [
            'an invalid name',
            ' ',
            null,
            GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NAME_INVALID,
        ],
        [
            'an unknown aisle',
            'Thon',
            UNKNOWN_ID,
            GroceriesExceptionCodeEnum.GROCERY_AISLE_NOT_FOUND,
        ],
    ])(
        'refuses %s and changes nothing',
        async (_label, name, aisleId, code) => {
            await expect(
                edit(name, aisleId ?? fresh.id.getValue()),
            ).rejects.toMatchObject({ code });
            expect(ctx.productRepository.storedSnapshots).toMatchObject([
                { name: 'Thon', aisleId: canned.id.getValue(), version: 1 },
            ]);
            expect(ctx.liveNotifier.changes).toEqual([]);
        },
    );

    it.each([
        ['an unknown product', AS_B, UNKNOWN_ID],
        ['a product of another couple', AS_STRANGER, null],
    ])('answers not found to %s', async (_label, context, productId) => {
        await expect(
            edit(
                'Thon',
                fresh.id.getValue(),
                context,
                productId ?? tuna.id.getValue(),
            ),
        ).rejects.toMatchObject({
            code: GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NOT_FOUND,
        });
    });
});
