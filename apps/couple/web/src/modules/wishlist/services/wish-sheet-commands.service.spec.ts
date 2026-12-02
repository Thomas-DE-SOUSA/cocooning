import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_WISH,
    A_WISH_LABEL,
    FakeWishLabelsGateway,
    FakeWishesGateway,
} from '@cocooning/couple-client-business-logic/testing';
import {
    CreateWishLabelUseCase,
    CreateWishUseCase,
    EditWishUseCase,
} from '@cocooning/couple-client-business-logic/wishlist';
import { ok } from '@cocooning/shared-kernel/utils';
import { createWishLabel } from './wish-label-commands.service';
import { createWish, editWish } from './wish-sheet-commands.service';

const t = (key: string) => key;
const A_SWEATER = {
    title: ' Pull en laine ',
    price: '59,90',
    size: 'M',
    shoeSize: '',
    color: '',
    link: '',
    note: '',
    desireLevel: 'HIGH',
    labelId: null,
};

const codeOf = (result: { success: boolean; error?: { code: string } }) =>
    result.success ? null : result.error?.code;

describe('Feature: the writes of the wish sheet sent by the server actions (R2, R5, R6)', () => {
    let wishes: FakeWishesGateway;

    beforeEach(() => {
        wishes = new FakeWishesGateway();
    });

    it('creates the wish read again by the schema, price in cents, and gives back its id', async () => {
        const result = await createWish(A_SWEATER, {
            t,
            createWish: new CreateWishUseCase(wishes),
        });

        expect(result).toEqual(ok({ wishId: A_WISH.wishId }));
        expect(wishes.calls).toEqual([
            {
                operation: 'create',
                request: expect.objectContaining({
                    title: 'Pull en laine',
                    priceCents: 5990,
                    shoeSize: null,
                }),
            },
        ]);
    });

    it('edits my wish by its id', async () => {
        const result = await editWish(A_WISH.wishId, A_SWEATER, {
            t,
            editWish: new EditWishUseCase(wishes),
        });

        expect(result).toEqual(ok(null));
        expect(wishes.calls.map(({ operation }) => operation)).toEqual([
            'edit',
        ]);
    });

    it.each([
        ['an empty title', A_WISH.wishId, { ...A_SWEATER, title: ' ' }],
        ['a price in words', A_WISH.wishId, { ...A_SWEATER, price: 'douze' }],
        ['an id that is no wish id', '../notes', A_SWEATER],
    ])('refuses %s without calling the API', async (_label, wishId, input) => {
        const result = await editWish(wishId, input, {
            t,
            editWish: new EditWishUseCase(wishes),
        });

        expect(codeOf(result)).toBe(ApiErrorCodeEnum.VALIDATION_ERROR);
        expect(wishes.calls).toEqual([]);
    });

    it('creates a label and gives it back without its date', async () => {
        const labels = new FakeWishLabelsGateway();

        const result = await createWishLabel(
            { name: ' Vêtements ', color: 'SAGE' },
            { t, createWishLabel: new CreateWishLabelUseCase(labels) },
        );

        expect(result).toEqual(
            ok({
                wishLabelId: A_WISH_LABEL.wishLabelId,
                name: 'Vêtements',
                color: 'SAGE',
            }),
        );
    });
});
