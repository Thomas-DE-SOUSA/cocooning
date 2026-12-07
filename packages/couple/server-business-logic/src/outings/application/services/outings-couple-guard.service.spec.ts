import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
} from '../../__tests__/fixtures/outings-test.data';

describe('Feature: the couple of the dates (decision 0041)', () => {
    let ctx: OutingsTestContext;

    beforeEach(() => {
        ctx = new OutingsTestContext();
    });
    afterEach(() => OutingId.resetForTests());

    it('gives the execution context of a partner of a formed couple', async () => {
        ctx.pairedCoupleProvider.givenPairedCouple(COUPLE_ID, [
            PARTNER_A,
            PARTNER_B,
        ]);
        await expect(
            ctx
                .outingsCoupleGuardService()
                .resolveExecutionContext({ userId: PARTNER_B }),
        ).resolves.toEqual({ coupleId: COUPLE_ID, userId: PARTNER_B });
    });

    it('refuses a partner without a formed couple (decision 0041)', async () => {
        await expect(
            ctx
                .outingsCoupleGuardService()
                .resolveExecutionContext({ userId: PARTNER_A }),
        ).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_COUPLE_NOT_PAIRED,
        });
    });
});
