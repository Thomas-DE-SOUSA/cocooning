import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import { FakeWishClaimsGateway } from '../../../testing/fake-wish-claims.gateway';
import {
    A_PARTNER_WISH,
    A_WISH_CLAIM,
    A_WISH_CLAIM_LIST,
} from '../../../testing/wishlist-fixtures';
import { ClaimWishUseCase } from './claim-wish.use-case';
import { ListMyWishClaimsUseCase } from './list-my-wish-claims.use-case';
import { MarkWishClaimPurchasedUseCase } from './mark-wish-claim-purchased.use-case';
import { UnclaimWishUseCase } from './unclaim-wish.use-case';

const WISH_ID = A_PARTNER_WISH.wishId;
const ALREADY_TAKEN = {
    code: ApiErrorCodeEnum.CONFLICT,
    message: 'Wish already claimed',
    backendCode: 'WISH_CLAIM_ALREADY_TAKEN',
};

describe('Feature: « Je m’en occupe » and « À offrir » from the PWA (R7, R8)', () => {
    let gateway: FakeWishClaimsGateway;

    beforeEach(() => {
        gateway = new FakeWishClaimsGateway();
    });

    it('lists the wishes I claimed', async () => {
        await expect(
            new ListMyWishClaimsUseCase(gateway).execute(),
        ).resolves.toEqual(ok(A_WISH_CLAIM_LIST));
        expect(gateway.calls).toEqual([{ operation: 'listMine' }]);
    });

    it('claims, ticks « Acheté » and unclaims', async () => {
        await expect(
            new ClaimWishUseCase(gateway).execute(WISH_ID),
        ).resolves.toEqual(ok(A_WISH_CLAIM));
        await expect(
            new MarkWishClaimPurchasedUseCase(gateway).execute(WISH_ID, true),
        ).resolves.toEqual(ok({ ...A_WISH_CLAIM, purchased: true }));
        await new UnclaimWishUseCase(gateway).execute(WISH_ID);
        expect(gateway.calls).toEqual([
            { operation: 'claim', wishId: WISH_ID },
            {
                operation: 'markPurchased',
                wishId: WISH_ID,
                request: { purchased: true },
            },
            { operation: 'unclaim', wishId: WISH_ID },
        ]);
    });

    it('returns a wish already claimed unchanged', async () => {
        gateway.givenRefusal(ALREADY_TAKEN);
        await expect(
            new ClaimWishUseCase(gateway).execute(WISH_ID),
        ).resolves.toEqual(fail(ALREADY_TAKEN));
    });
});
