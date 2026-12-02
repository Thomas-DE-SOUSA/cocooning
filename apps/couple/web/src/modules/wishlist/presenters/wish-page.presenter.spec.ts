import {
    A_PARTNER_WISH,
    A_WISH,
    A_WISH_LABEL_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import type { WishResponse } from '@cocooning/couple-contract/wishlist';
import { WishStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { presentWishPage } from './wish-page.presenter';

const LABELS = ok(A_WISH_LABEL_LIST);
const MY_WISHES = '/lists?section=WISHES&view=MINE';

const wishOf = (wish: WishResponse) => {
    const page = presentWishPage({ wish: ok(wish), labels: LABELS });
    return page.viewModel?.step === 'WISH' ? page.viewModel.wish : null;
};

describe('Feature: the page of a wish (R2, R5, R7, R9)', () => {
    it('lets the author act on her wish, back to « Mes envies », with its details and its shop', () => {
        expect(wishOf(A_WISH)).toEqual(
            expect.objectContaining({
                role: 'OWNER',
                backView: 'MINE',
                backHref: MY_WISHES,
                specs: [
                    { spec: 'SHOE_SIZE', value: null },
                    { spec: 'SIZE', value: 'M' },
                    { spec: 'COLOR', value: 'Bleu' },
                ],
                note: null,
                link: {
                    href: 'https://shop.example/pull',
                    domain: 'shop.example',
                },
            }),
        );
    });

    it('R5: writes the wish of the author back in the sheet, with its photo; the other cannot edit it', () => {
        expect(wishOf(A_WISH)?.card.edition).toEqual({
            mode: 'EDIT',
            wishId: A_WISH.wishId,
            formInput: expect.objectContaining({
                title: 'Pull en laine',
                price: '59,90',
            }),
            photoSrc: `/api/wishes/${A_WISH.wishId}/photo?v=${A_WISH.photoId}`,
        });
        expect(wishOf(A_PARTNER_WISH)?.card.edition).toBeNull();
    });

    it.each([
        ['available', { claimedByMe: false }, 'CLAIMABLE'],
        ['claimed by me', { claimedByMe: true }, 'CLAIMED_BY_ME'],
        [
            'set aside, even claimed by me',
            { claimedByMe: true, status: WishStatusEnum.SET_ASIDE },
            'SET_ASIDE_BY_PARTNER',
        ],
    ] as const)(
        'offers a wish of the other %s as %s',
        (_label, change, role) => {
            expect(wishOf({ ...A_PARTNER_WISH, ...change })).toEqual(
                expect.objectContaining({
                    role,
                    backView: 'PARTNER',
                    backHref: '/lists?section=WISHES&view=PARTNER',
                }),
            );
        },
    );

    it('hides the details and the shop a wish does not give, and drops the www of a shop', () => {
        expect(
            wishOf({
                ...A_PARTNER_WISH,
                size: null,
                shoeSize: null,
                color: null,
                link: 'https://www.boutique.example/baskets',
            }),
        ).toEqual(
            expect.objectContaining({
                specs: null,
                link: {
                    href: 'https://www.boutique.example/baskets',
                    domain: 'boutique.example',
                },
            }),
        );
    });

    it.each([
        [ApiErrorCodeEnum.UNAUTHORIZED, null, WebRouterEnum.ACCOUNT_SIGN_IN],
        [
            ApiErrorCodeEnum.NOT_FOUND,
            'WISH_COUPLE_NOT_PAIRED',
            WebRouterEnum.COUPLE_PAIRING,
        ],
        [ApiErrorCodeEnum.NOT_FOUND, 'WISH_NOT_FOUND', MY_WISHES],
        [ApiErrorCodeEnum.VALIDATION_ERROR, null, MY_WISHES],
    ])('sends a %s refusal (%s) elsewhere', (code, backendCode, route) => {
        const error = { code, message: 'Refused', backendCode };
        expect(
            presentWishPage({ wish: fail(error), labels: LABELS }).redirectTo,
        ).toBe(route);
    });

    it('says a wish it could not read, with the way back', () => {
        const error = {
            code: ApiErrorCodeEnum.NETWORK_ERROR,
            message: 'Unreachable',
            backendCode: null,
        };

        expect(
            presentWishPage({ wish: ok(A_WISH), labels: fail(error) })
                .viewModel,
        ).toEqual({ step: 'UNAVAILABLE', error, backHref: MY_WISHES });
    });
});
