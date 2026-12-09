import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import type { GroceryProduct } from '../../domain/models/grocery-product.aggregate';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceryList } from '../../domain/value-objects/grocery-list.vo';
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
} from '../../__tests__/fixtures/groceries-test.data';

const { HOME, MINE } = GroceryListKindEnum;

describe('Feature: mark a product missing (R2)', () => {
    let ctx: GroceriesTestContext;
    let tuna: GroceryProduct;

    beforeEach(() => {
        ctx = new GroceriesTestContext();
        tuna = ctx.givenProductOf(AS_A, ctx.givenAisleOf(AS_A));
    });
    afterEach(() => GroceryAisleId.resetForTests());

    const mark = (
        kind: typeof HOME | typeof MINE,
        context = AS_B,
        productId = tuna.id.getValue(),
    ) =>
        ctx
            .markGroceryProductMissingUseCase()
            .execute(context, { kind, productId });

    it('writes the row of « Chez nous » with who and when, then tells « Chez nous »', async () => {
        await expect(mark(HOME)).resolves.toBeUndefined();
        expect(ctx.missingProductRepository.storedRows).toEqual([
            {
                coupleId: COUPLE_ID,
                list: GroceryList.home(),
                productId: tuna.id.getValue(),
                markedBy: PARTNER_B,
                markedAt: NOW,
            },
        ]);
        expect(ctx.liveNotifier.changes).toEqual([
            {
                coupleId: COUPLE_ID,
                list: GroceryList.home(),
                productId: tuna.id.getValue(),
                actorId: PARTNER_B,
            },
        ]);
    });

    it('R1: « Chez moi » is always the list of who marks it', async () => {
        await mark(MINE);
        expect(ctx.missingProductRepository.storedRows).toMatchObject([
            { list: GroceryList.mineOf(PARTNER_B) },
        ]);
        expect(ctx.liveNotifier.changes).toMatchObject([
            { list: GroceryList.mineOf(PARTNER_B) },
        ]);
    });

    it('is idempotent: a product already missing keeps its first mark', async () => {
        await mark(HOME, AS_A);
        ctx.dateTimeProvider.setNow(LATER);
        await mark(HOME);
        expect(ctx.missingProductRepository.storedRows).toMatchObject([
            { markedBy: PARTNER_A, markedAt: NOW },
        ]);
        expect(ctx.liveNotifier.changes).toHaveLength(2);
    });

    it.each([
        ['an unknown product', AS_B, UNKNOWN_ID],
        ['a product of another couple', AS_STRANGER, null],
    ])(
        'answers not found to %s and tells nobody',
        async (_label, context, id) => {
            await expect(
                mark(HOME, context, id ?? tuna.id.getValue()),
            ).rejects.toMatchObject({
                code: GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NOT_FOUND,
            });
            expect(ctx.missingProductRepository.storedRows).toEqual([]);
            expect(ctx.liveNotifier.changes).toEqual([]);
        },
    );
});
