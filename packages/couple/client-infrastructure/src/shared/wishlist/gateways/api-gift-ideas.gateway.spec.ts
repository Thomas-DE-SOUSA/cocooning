import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_GIFT_IDEA,
    A_GIFT_IDEA_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import {
    ACCEPT,
    API,
    JSON_BODY,
    SESSION_COOKIE,
    aGiftIdeasGateway,
    anApiRefusal,
} from './__tests__/wishlist-gateway-test.context';
import { ApiGiftIdeasGateway } from './api-gift-ideas.gateway';

const GIFT_IDEA_ID = A_GIFT_IDEA.giftIdeaId;
const GIFT_IDEA_URL = `${API}/gift-ideas/${GIFT_IDEA_ID}`;
const DETAILS = {
    title: 'Écharpe',
    priceCents: 4500,
    size: null,
    shoeSize: null,
    color: 'Rouge',
    link: null,
    note: null,
    desireLevel: WishDesireLevelEnum.HIGH,
};
const aGateway = (token?: string | null) =>
    aGiftIdeasGateway(ApiGiftIdeasGateway, token);

describe('Feature: the PWA reaches my gift ideas through the API', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    describe('Scenario: R13, reading « Mes idées » and one idea', () => {
        it('reads my ideas and one idea with the session', async () => {
            fakeFetch.givenResponse(200, JSON.stringify(A_GIFT_IDEA_LIST));
            await expect(aGateway().listMine()).resolves.toEqual(
                ok(A_GIFT_IDEA_LIST),
            );
            fakeFetch.givenResponse(200, JSON.stringify(A_GIFT_IDEA));
            await expect(aGateway().get(GIFT_IDEA_ID)).resolves.toEqual(
                ok(A_GIFT_IDEA),
            );
            expect(fakeFetch.calls).toEqual(
                [`${API}/gift-ideas`, GIFT_IDEA_URL].map((url) => ({
                    url,
                    method: 'GET',
                    headers: { ...ACCEPT, ...SESSION_COOKIE },
                    body: null,
                })),
            );
        });

        it('returns the idea of the other partner as not found', async () => {
            const code = WishlistExceptionCodeEnum.GIFT_IDEA_NOT_FOUND;
            fakeFetch.givenResponse(404, anApiRefusal(404, code));
            await expect(aGateway().get(GIFT_IDEA_ID)).resolves.toEqual(
                fail({
                    code: ApiErrorCodeEnum.NOT_FOUND,
                    message: 'Refused',
                    backendCode: code,
                }),
            );
        });

        it('refuses an idea whose answer breaks the contract', async () => {
            fakeFetch.givenResponse(
                200,
                JSON.stringify({ ...A_GIFT_IDEA, planned: 'yes' }),
            );
            const result = await aGateway().get(GIFT_IDEA_ID);
            expect(result.success === false && result.error.code).toBe(
                ApiErrorCodeEnum.INVALID_RESPONSE,
            );
        });
    });

    describe('Scenario: R14, R16, the author writes her idea', () => {
        it('creates with trimmed details and edits with every detail', async () => {
            fakeFetch.givenResponse(200, JSON.stringify(A_GIFT_IDEA));
            await aGateway().create({ ...DETAILS, title: ' Écharpe ' });
            await aGateway().edit(GIFT_IDEA_ID, DETAILS);
            expect(fakeFetch.calls).toEqual([
                {
                    url: `${API}/gift-ideas`,
                    method: 'POST',
                    headers: { ...JSON_BODY, ...SESSION_COOKIE },
                    body: JSON.stringify(DETAILS),
                },
                {
                    url: GIFT_IDEA_URL,
                    method: 'PATCH',
                    headers: { ...JSON_BODY, ...SESSION_COOKIE },
                    body: JSON.stringify(DETAILS),
                },
            ]);
        });

        it('deletes from a 204', async () => {
            fakeFetch.givenResponse(204, '');
            await expect(aGateway().delete(GIFT_IDEA_ID)).resolves.toEqual(
                ok(null),
            );
            expect(fakeFetch.calls[0]).toMatchObject({
                url: GIFT_IDEA_URL,
                method: 'DELETE',
            });
        });
    });

    describe('Scenario: R15, « Je vais l’offrir » and « Acheté »', () => {
        it('plans, ticks « Acheté », then unplans from a 204', async () => {
            fakeFetch.givenResponse(
                200,
                JSON.stringify({ ...A_GIFT_IDEA, planned: true }),
            );
            await aGateway().plan(GIFT_IDEA_ID);
            await aGateway().markPurchased(GIFT_IDEA_ID, { purchased: true });
            fakeFetch.givenResponse(204, '');
            await expect(aGateway().unplan(GIFT_IDEA_ID)).resolves.toEqual(
                ok(null),
            );
            expect(
                fakeFetch.calls.map(({ url, method, body }) => [
                    method,
                    url,
                    body,
                ]),
            ).toEqual([
                ['POST', `${GIFT_IDEA_URL}/plan`, null],
                [
                    'PATCH',
                    `${GIFT_IDEA_URL}/purchase`,
                    JSON.stringify({ purchased: true }),
                ],
                ['DELETE', `${GIFT_IDEA_URL}/plan`, null],
            ]);
        });

        it('returns an idea not planned with its backend code', async () => {
            const code = WishlistExceptionCodeEnum.GIFT_IDEA_STATUS_INVALID;
            fakeFetch.givenResponse(409, anApiRefusal(409, code));
            await expect(
                aGateway().markPurchased(GIFT_IDEA_ID, { purchased: true }),
            ).resolves.toEqual(
                fail({
                    code: ApiErrorCodeEnum.CONFLICT,
                    message: 'Refused',
                    backendCode: code,
                }),
            );
        });
    });

    describe('Scenario: a request outside the contract or without session', () => {
        it('refuses an empty title without calling the API', async () => {
            const result = await aGateway().create({ ...DETAILS, title: ' ' });
            expect(result.success === false && result.error.code).toBe(
                ApiErrorCodeEnum.VALIDATION_ERROR,
            );
            expect(fakeFetch.calls).toEqual([]);
        });

        it('refuses without calling the API when there is no session', async () => {
            const result = await aGateway(null).listMine();
            expect(result.success === false && result.error.code).toBe(
                ApiErrorCodeEnum.UNAUTHORIZED,
            );
            expect(fakeFetch.calls).toEqual([]);
        });
    });
});
