import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceriesTestContext } from '../../__tests__/fixtures/groceries-test.context';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
} from '../../__tests__/fixtures/groceries-test.data';

describe('Feature: the couple of the groceries (decisions 0041, 0087)', () => {
    let ctx: GroceriesTestContext;

    beforeEach(() => {
        ctx = new GroceriesTestContext();
    });
    afterEach(() => GroceryAisleId.resetForTests());

    it('gives the execution context of a partner of a formed couple, with the other partner', async () => {
        ctx.pairedCoupleProvider.givenPairedCouple(COUPLE_ID, [
            PARTNER_A,
            PARTNER_B,
        ]);
        await expect(
            ctx
                .groceriesCoupleGuardService()
                .resolveExecutionContext({ userId: PARTNER_B }),
        ).resolves.toEqual({
            coupleId: COUPLE_ID,
            userId: PARTNER_B,
            partnerId: PARTNER_A,
        });
    });

    it('R1: refuses a partner without a formed couple', async () => {
        await expect(
            ctx
                .groceriesCoupleGuardService()
                .resolveExecutionContext({ userId: PARTNER_A }),
        ).rejects.toMatchObject({
            code: GroceriesExceptionCodeEnum.GROCERY_COUPLE_NOT_PAIRED,
        });
    });
});
