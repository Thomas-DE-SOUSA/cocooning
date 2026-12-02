import {
    A_PARTNER_WISH,
    A_WISH,
    A_WISH_CLAIM,
    A_WISH_LABEL,
    A_WISH_LABEL_LIST,
    A_WISH_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { WishStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { WishlistStepEnum } from '../view-models/wishlist-screen.view-model';
import { presentWishlistPage } from './wishlist-page.presenter';
import { presentWishlistView } from './wishlist-query.presenter';

const NBSP = ' ';
const UNREACHABLE = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Unreachable',
    backendCode: null,
};
const READ = {
    wishes: ok(A_WISH_LIST),
    claims: ok({ items: [A_WISH_CLAIM] }),
    labels: ok(A_WISH_LABEL_LIST),
};

describe('Feature: the Envies section (R1, R4, R6, R8, decision 0062)', () => {
    it('opens « Mes envies » when the view is missing or unknown', () => {
        expect(presentWishlistView({})).toBe('MINE');
        expect(presentWishlistView({ view: 'ALL' })).toBe('MINE');
        expect(presentWishlistView({ view: 'GIFTS' })).toBe('GIFTS');
    });

    it('shows my wishes as cards, with the three lists and what is left to offer', () => {
        const page = presentWishlistPage('MINE', READ);

        expect(page.viewModel).toEqual({
            step: WishlistStepEnum.WISHES,
            view: 'MINE',
            tabs: [
                {
                    view: 'MINE',
                    href: '/lists?section=WISHES&view=MINE',
                    isCurrent: true,
                    count: null,
                },
                {
                    view: 'PARTNER',
                    href: '/lists?section=WISHES&view=PARTNER',
                    isCurrent: false,
                    count: null,
                },
                {
                    view: 'GIFTS',
                    href: '/lists?section=WISHES&view=GIFTS',
                    isCurrent: false,
                    count: 1,
                },
            ],
            labels: [
                expect.objectContaining({
                    wishLabelId: A_WISH_LABEL.wishLabelId,
                }),
                expect.anything(),
            ],
            cards: [
                {
                    wishId: A_WISH.wishId,
                    href: `/lists/wishes/${A_WISH.wishId}`,
                    title: 'Pull en laine',
                    price: `59,90${NBSP}€`,
                    desireLevel: 'HIGH',
                    hearts: 3,
                    tint: 'SAGE',
                    labelId: A_WISH_LABEL.wishLabelId,
                    labelName: 'Vêtements',
                    photoSrc: `/api/wishes/${A_WISH.wishId}/photo?v=${A_WISH.photoId}`,
                    isSetAside: false,
                    claimedByMe: false,
                    edition: expect.objectContaining({
                        mode: 'EDIT',
                        wishId: A_WISH.wishId,
                    }),
                },
            ],
        });
    });

    it('leaves a card neutral when its label was deleted meanwhile, and greys a wish set aside', () => {
        const page = presentWishlistPage('PARTNER', {
            ...READ,
            wishes: ok({
                items: [
                    {
                        ...A_PARTNER_WISH,
                        labelId: 'gone',
                        status: WishStatusEnum.SET_ASIDE,
                    },
                ],
            }),
        });

        expect(page.viewModel).toEqual(
            expect.objectContaining({
                cards: [
                    expect.objectContaining({
                        tint: 'NEUTRAL',
                        labelId: null,
                        labelName: null,
                        price: null,
                        photoSrc: null,
                        isSetAside: true,
                        claimedByMe: true,
                    }),
                ],
            }),
        );
    });

    it('shows « À offrir » with what is left to buy and its total (R8, R10)', () => {
        const page = presentWishlistPage('GIFTS', {
            ...READ,
            wishes: null,
            claims: ok({
                items: [
                    A_WISH_CLAIM,
                    { ...A_WISH_CLAIM, wishId: 'bought', purchased: true },
                    {
                        ...A_WISH_CLAIM,
                        wishId: 'aside',
                        status: WishStatusEnum.SET_ASIDE,
                    },
                ],
            }),
        });

        expect(page.viewModel).toEqual(
            expect.objectContaining({
                step: WishlistStepEnum.GIFTS,
                summary: {
                    toBuyCount: 1,
                    boughtCount: 1,
                    totalLeft: `45${NBSP}€`,
                },
                gifts: [
                    expect.objectContaining({
                        wishId: A_WISH_CLAIM.wishId,
                        link: A_WISH_CLAIM.link,
                        size: 'M',
                        purchased: false,
                    }),
                    expect.objectContaining({ purchased: true }),
                    expect.objectContaining({ isSetAside: true }),
                ],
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
    ])('sends a %s refusal elsewhere', (code, backendCode, route) => {
        const error = { code, message: 'Refused', backendCode };
        expect(
            presentWishlistPage('MINE', { ...READ, wishes: fail(error) })
                .redirectTo,
        ).toBe(route);
    });

    it('keeps the three lists above wishes it could not read', () => {
        const page = presentWishlistPage('PARTNER', {
            ...READ,
            labels: fail(UNREACHABLE),
        });

        expect(page.viewModel).toEqual(
            expect.objectContaining({
                step: WishlistStepEnum.UNAVAILABLE,
                error: UNREACHABLE,
            }),
        );
    });
});
