import {
    A_GIFT_IDEA,
    A_PLANNED_GIFT_IDEA,
} from '@cocooning/couple-client-business-logic/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { GiftIdeaPageStepEnum } from '../view-models/gift-idea-page.view-model';
import { presentGiftIdeaPage } from './gift-idea-page.presenter';

const MY_IDEAS = '/wishlist?view=IDEAS';
const refusal = (code: string, backendCode: string | null) => ({
    code: code as typeof ApiErrorCodeEnum.NOT_FOUND,
    message: 'Refused',
    backendCode,
});

describe('Feature: the page of my gift idea (R13 to R16)', () => {
    it('shows my idea with its specs, its shop and the way back to « Mes idées »', () => {
        const page = presentGiftIdeaPage(ok(A_GIFT_IDEA));

        expect(page.viewModel).toEqual({
            step: GiftIdeaPageStepEnum.GIFT_IDEA,
            giftIdea: {
                card: expect.objectContaining({
                    giftIdeaId: A_GIFT_IDEA.giftIdeaId,
                    title: 'Écharpe en cachemire',
                    planned: false,
                }),
                backHref: MY_IDEAS,
                specs: [
                    { spec: 'SHOE_SIZE', value: null },
                    { spec: 'SIZE', value: null },
                    { spec: 'COLOR', value: 'Rouge' },
                ],
                note: null,
                link: {
                    href: 'https://shop.example/echarpe',
                    domain: 'shop.example',
                },
                edition: {
                    mode: 'EDIT',
                    cardId: A_GIFT_IDEA.giftIdeaId,
                    formInput: expect.objectContaining({
                        title: 'Écharpe en cachemire',
                        price: '89',
                        labelId: null,
                    }),
                    photoSrc: `/api/gift-ideas/${A_GIFT_IDEA.giftIdeaId}/photo?v=${A_GIFT_IDEA.photoId}`,
                },
            },
        });
    });

    it('leaves out the specs and the shop of an idea that has none', () => {
        const page = presentGiftIdeaPage(ok(A_PLANNED_GIFT_IDEA));

        expect(page.viewModel).toEqual(
            expect.objectContaining({
                giftIdea: expect.objectContaining({ specs: null, link: null }),
            }),
        );
    });

    it.each([
        [
            'an idea of the other partner or unknown',
            refusal(ApiErrorCodeEnum.NOT_FOUND, 'GIFT_IDEA_NOT_FOUND'),
            MY_IDEAS,
        ],
        [
            'an invalid id',
            refusal(ApiErrorCodeEnum.VALIDATION_ERROR, null),
            MY_IDEAS,
        ],
        [
            'a refused session',
            refusal(ApiErrorCodeEnum.UNAUTHORIZED, null),
            WebRouterEnum.ACCOUNT_SIGN_IN,
        ],
        [
            'a couple not formed',
            refusal(ApiErrorCodeEnum.NOT_FOUND, 'WISH_COUPLE_NOT_PAIRED'),
            WebRouterEnum.COUPLE_PAIRING,
        ],
    ])('sends %s elsewhere', (_label, error, route) => {
        expect(presentGiftIdeaPage(fail(error)).redirectTo).toBe(route);
    });

    it('stays on the page, unavailable, when the API cannot be reached', () => {
        const error = refusal(ApiErrorCodeEnum.NETWORK_ERROR, null);

        expect(presentGiftIdeaPage(fail(error)).viewModel).toEqual({
            step: GiftIdeaPageStepEnum.UNAVAILABLE,
            error,
            backHref: MY_IDEAS,
        });
    });
});
