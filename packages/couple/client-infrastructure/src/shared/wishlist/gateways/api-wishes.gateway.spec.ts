import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_PARTNER_WISH_LIST,
    A_WISH,
    A_WISH_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import {
    ACCEPT,
    API,
    JSON_BODY,
    SESSION_COOKIE,
    aWishlistGateway,
    anApiRefusal,
} from './__tests__/wishlist-gateway-test.context';
import { ApiWishesGateway } from './api-wishes.gateway';

const WISH_ID = A_WISH.wishId;
const DETAILS = {
    title: 'Pull en laine',
    priceCents: 5990,
    size: 'M',
    shoeSize: null,
    color: null,
    link: null,
    note: null,
    desireLevel: WishDesireLevelEnum.HIGH,
    labelId: null,
};
const aGateway = (token?: string | null) =>
    aWishlistGateway(ApiWishesGateway, token);

describe('Feature: the PWA reaches the wishes through the API', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    describe('Scenario: R1, reading the lists and one wish', () => {
        it('reads my wishes, my partner’s and one wish with the session', async () => {
            fakeFetch.givenResponse(200, JSON.stringify(A_WISH_LIST));
            await expect(aGateway().listMine()).resolves.toEqual(
                ok(A_WISH_LIST),
            );
            fakeFetch.givenResponse(200, JSON.stringify(A_PARTNER_WISH_LIST));
            await expect(aGateway().listPartner()).resolves.toEqual(
                ok(A_PARTNER_WISH_LIST),
            );
            fakeFetch.givenResponse(200, JSON.stringify(A_WISH));
            await expect(aGateway().get(WISH_ID)).resolves.toEqual(ok(A_WISH));
            expect(fakeFetch.calls).toEqual(
                [
                    `${API}/wish-lists/mine`,
                    `${API}/wish-lists/partner`,
                    `${API}/wishes/${WISH_ID}`,
                ].map((url) => ({
                    url,
                    method: 'GET',
                    headers: { ...ACCEPT, ...SESSION_COOKIE },
                    body: null,
                })),
            );
        });

        it('refuses a wish whose answer breaks the contract', async () => {
            fakeFetch.givenResponse(
                200,
                JSON.stringify({ ...A_WISH, status: 'GONE' }),
            );
            const result = await aGateway().get(WISH_ID);
            expect(result.success === false && result.error.code).toBe(
                ApiErrorCodeEnum.INVALID_RESPONSE,
            );
        });
    });

    describe('Scenario: R2, R5, R9, R11, the author changes her wish', () => {
        it('creates with trimmed details and edits with every detail', async () => {
            fakeFetch.givenResponse(200, JSON.stringify(A_WISH));
            await aGateway().create({ ...DETAILS, title: ' Pull en laine ' });
            await aGateway().edit(WISH_ID, DETAILS);
            expect(fakeFetch.calls).toEqual([
                {
                    url: `${API}/wishes`,
                    method: 'POST',
                    headers: { ...JSON_BODY, ...SESSION_COOKIE },
                    body: JSON.stringify(DETAILS),
                },
                {
                    url: `${API}/wishes/${WISH_ID}`,
                    method: 'PATCH',
                    headers: { ...JSON_BODY, ...SESSION_COOKIE },
                    body: JSON.stringify(DETAILS),
                },
            ]);
        });

        it('sets aside, restores, then deletes from a 204', async () => {
            fakeFetch.givenResponse(200, JSON.stringify(A_WISH));
            await aGateway().setAside(WISH_ID);
            await aGateway().restore(WISH_ID);
            fakeFetch.givenResponse(204, '');
            await expect(aGateway().delete(WISH_ID)).resolves.toEqual(ok(null));
            expect(
                fakeFetch.calls.map(({ url, method }) => [method, url]),
            ).toEqual([
                ['POST', `${API}/wishes/${WISH_ID}/set-aside`],
                ['POST', `${API}/wishes/${WISH_ID}/restore`],
                ['DELETE', `${API}/wishes/${WISH_ID}`],
            ]);
        });

        it('returns the partner’s attempt with its backend code (R5)', async () => {
            const code = WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER;
            fakeFetch.givenResponse(403, anApiRefusal(403, code));
            await expect(aGateway().delete(WISH_ID)).resolves.toEqual(
                fail({
                    code: ApiErrorCodeEnum.FORBIDDEN,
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
