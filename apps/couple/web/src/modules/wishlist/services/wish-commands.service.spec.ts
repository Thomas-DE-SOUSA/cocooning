import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { ok } from '@cocooning/shared-kernel/utils';
import { actOnWish, markWishClaimPurchased } from './wish-commands.service';

const WISH_ID = '01936b2e-7c4a-7000-8000-0000000000d1';

const codeOf = (result: { success: boolean; error?: { code: string } }) =>
    result.success ? null : result.error?.code;

describe('Feature: the commands on a wish sent by the server actions (core-frontend.md rule 14)', () => {
    it('calls the use case with a valid wish id', async () => {
        const called: string[] = [];

        const result = await actOnWish(WISH_ID, (wishId) => {
            called.push(wishId);
            return Promise.resolve(ok({ wishId }));
        });

        expect(result).toEqual(ok(null));
        expect(called).toEqual([WISH_ID]);
    });

    it('refuses an id that is no wish id without calling the use case', async () => {
        const called: string[] = [];

        const result = await actOnWish('../claim', (wishId) => {
            called.push(wishId);
            return Promise.resolve(ok(null));
        });

        expect(codeOf(result)).toBe(ApiErrorCodeEnum.VALIDATION_ERROR);
        expect(called).toEqual([]);
    });

    it('R8: ticks « Acheté » with a boolean only', async () => {
        const called: string[] = [];
        const mark = (wishId: string, purchased: boolean) => {
            called.push(`${wishId}:${purchased}`);
            return Promise.resolve(ok(null));
        };

        expect(await markWishClaimPurchased(WISH_ID, true, mark)).toEqual(
            ok(null),
        );
        expect(codeOf(await markWishClaimPurchased(WISH_ID, 'yes', mark))).toBe(
            ApiErrorCodeEnum.VALIDATION_ERROR,
        );
        expect(called).toEqual([`${WISH_ID}:true`]);
    });
});
