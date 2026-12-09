import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceriesTestContext } from '../../__tests__/fixtures/groceries-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    LATER,
    PARTNER_B,
} from '../../__tests__/fixtures/groceries-test.data';

const { HOME, MINE } = GroceryListKindEnum;

describe('Feature: read a grocery list (R1 to R3)', () => {
    let ctx: GroceriesTestContext;

    beforeEach(() => {
        ctx = new GroceriesTestContext();
    });
    afterEach(() => GroceryAisleId.resetForTests());

    const read = (kind = HOME as string, context = AS_A) =>
        ctx
            .getGroceryListUseCase()
            .execute(context, { kind: kind as typeof HOME });

    it('R3: gives the aisles in the order of the shop, their products alphabetically, and what is missing', async () => {
        const hygiene = ctx.givenAisleOf(AS_A, 'Hygiène', 1);
        const fresh = ctx.givenAisleOf(AS_A, 'Produits frais', 0);
        const deo = ctx.givenProductOf(AS_A, hygiene, 'Déodorant');
        const soap = ctx.givenProductOf(AS_A, hygiene, 'Gel douche');
        const brush = ctx.givenProductOf(AS_B, hygiene, 'brosses à dents');
        const milk = ctx.givenProductOf(AS_A, fresh, 'Lait');
        ctx.dateTimeProvider.setNow(LATER);
        await ctx.givenMissing(AS_B, HOME, deo);
        await expect(read()).resolves.toEqual({
            kind: HOME,
            missingCount: 1,
            aisles: [
                {
                    aisleId: fresh.id.getValue(),
                    name: 'Produits frais',
                    missingCount: 0,
                    products: [
                        {
                            productId: milk.id.getValue(),
                            name: 'Lait',
                            missing: false,
                            markedBy: null,
                            markedAt: null,
                        },
                    ],
                },
                {
                    aisleId: hygiene.id.getValue(),
                    name: 'Hygiène',
                    missingCount: 1,
                    products: [
                        expect.objectContaining({
                            productId: brush.id.getValue(),
                            missing: false,
                        }),
                        {
                            productId: deo.id.getValue(),
                            name: 'Déodorant',
                            missing: true,
                            markedBy: PARTNER_B,
                            markedAt: LATER,
                        },
                        expect.objectContaining({
                            productId: soap.id.getValue(),
                            missing: false,
                        }),
                    ],
                },
            ],
        });
    });

    it('R2: what is missing at home says nothing of « Chez moi », and the other’s « Chez moi » stays his', async () => {
        const aisle = ctx.givenAisleOf(AS_A);
        const tuna = ctx.givenProductOf(AS_A, aisle);
        await ctx.givenMissing(AS_A, HOME, tuna);
        await ctx.givenMissing(AS_B, MINE, tuna);
        await expect(read(MINE)).resolves.toMatchObject({
            kind: MINE,
            missingCount: 0,
        });
        await expect(read(MINE, AS_B)).resolves.toMatchObject({
            missingCount: 1,
        });
    });

    it('R5: never shows the aisles or the products of another couple', async () => {
        const aisle = ctx.givenAisleOf(AS_A);
        ctx.givenProductOf(AS_A, aisle);
        await expect(read(HOME, AS_STRANGER)).resolves.toEqual({
            kind: HOME,
            missingCount: 0,
            aisles: [],
        });
    });
});
