import { WishStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import { FakeWishesGateway } from '../../../testing/fake-wishes.gateway';
import {
    A_PARTNER_WISH_LIST,
    A_WISH,
    A_WISH_LIST,
} from '../../../testing/wishlist-fixtures';
import { CreateWishUseCase } from './create-wish.use-case';
import { DeleteWishUseCase } from './delete-wish.use-case';
import { EditWishUseCase } from './edit-wish.use-case';
import { GetWishUseCase } from './get-wish.use-case';
import { ListMyWishesUseCase } from './list-my-wishes.use-case';
import { ListPartnerWishesUseCase } from './list-partner-wishes.use-case';
import { RestoreWishUseCase } from './restore-wish.use-case';
import { SetWishAsideUseCase } from './set-wish-aside.use-case';

const WISH_ID = A_WISH.wishId;
const FORM = {
    title: 'Pull',
    price: 5990,
    size: 'M',
    shoeSize: null,
    color: null,
    link: null,
    note: null,
    desireLevel: 'HIGH' as const,
    labelId: null,
};
const { price, ...DETAILS } = FORM;
const REQUEST = { ...DETAILS, priceCents: price };
const RESERVED = {
    code: ApiErrorCodeEnum.FORBIDDEN,
    message: 'Wish reserved to its owner',
    backendCode: 'WISH_RESERVED_TO_OWNER',
};

describe('Feature: the wishes of the couple from the PWA', () => {
    let gateway: FakeWishesGateway;

    beforeEach(() => {
        gateway = new FakeWishesGateway();
    });

    describe('Scenario: R1, reading the two lists and one wish', () => {
        it('lists my wishes, then my partner’s', async () => {
            await expect(
                new ListMyWishesUseCase(gateway).execute(),
            ).resolves.toEqual(ok(A_WISH_LIST));
            await expect(
                new ListPartnerWishesUseCase(gateway).execute(),
            ).resolves.toEqual(ok(A_PARTNER_WISH_LIST));
            await new GetWishUseCase(gateway).execute(WISH_ID);
            expect(gateway.calls).toEqual([
                { operation: 'listMine' },
                { operation: 'listPartner' },
                { operation: 'get', wishId: WISH_ID },
            ]);
        });
    });

    describe('Scenario: R2, R5, the author writes her wish', () => {
        it('creates and edits with the price in cents', async () => {
            await new CreateWishUseCase(gateway).execute(FORM);
            await new EditWishUseCase(gateway).execute(WISH_ID, FORM);
            expect(gateway.calls).toEqual([
                { operation: 'create', request: REQUEST },
                { operation: 'edit', wishId: WISH_ID, request: REQUEST },
            ]);
        });

        it('sets aside, restores and deletes', async () => {
            await expect(
                new SetWishAsideUseCase(gateway).execute(WISH_ID),
            ).resolves.toEqual(
                ok({ ...A_WISH, status: WishStatusEnum.SET_ASIDE }),
            );
            await new RestoreWishUseCase(gateway).execute(WISH_ID);
            await expect(
                new DeleteWishUseCase(gateway).execute(WISH_ID),
            ).resolves.toEqual(ok(null));
            expect(gateway.calls.map(({ operation }) => operation)).toEqual([
                'setAside',
                'restore',
                'delete',
            ]);
        });
    });

    it('returns the refusal of the API unchanged (R5)', async () => {
        gateway.givenRefusal(RESERVED);
        await expect(
            new EditWishUseCase(gateway).execute(WISH_ID, FORM),
        ).resolves.toEqual(fail(RESERVED));
    });
});
