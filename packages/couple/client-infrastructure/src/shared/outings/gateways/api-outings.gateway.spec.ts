import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_DONE_OUTING,
    A_PLANNED_OUTING_LIST,
    AN_OUTING,
    AN_OUTING_MEMORY_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import {
    ACCEPT,
    anApiRefusal,
    anOutingsGateway,
    API,
    JSON_BODY,
    SESSION_COOKIE,
} from './__tests__/outings-gateway-test.context';

const OUTING_ID = AN_OUTING.outingId;
const MEMORY_ID = '01936b2e-7c4a-7000-8000-000000000b21';
const DETAILS = {
    name: 'Da Mimmo',
    labelId: AN_OUTING.labelId,
    address: null,
    countryCode: null,
    priceRange: null,
    fixedPriceCents: 1250,
    cuisine: null,
    link: null,
    note: null,
    latitude: 48.8722,
    longitude: 2.3555,
};
const MEMORY = { day: '2026-12-07', note: null };
const DONE = { ...MEMORY, visibility: 'SHARED' } as const;
const READ = { headers: { ...ACCEPT, ...SESSION_COOKIE }, body: null };
const sent = (body: unknown) => ({
    headers: { ...JSON_BODY, ...SESSION_COOKIE },
    body: JSON.stringify(body),
});

describe('Feature: the PWA reaches the dates of the couple', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('reads the dates to do, « Souvenirs » and one date with the session (R1, R12)', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_PLANNED_OUTING_LIST));
        await expect(anOutingsGateway().listPlanned()).resolves.toEqual(
            ok(A_PLANNED_OUTING_LIST),
        );
        fakeFetch.givenResponse(200, JSON.stringify(AN_OUTING_MEMORY_LIST));
        await anOutingsGateway().listMemories();
        fakeFetch.givenResponse(200, JSON.stringify(AN_OUTING));
        await anOutingsGateway().get(OUTING_ID);
        expect(fakeFetch.calls).toEqual([
            { url: `${API}/outings`, method: 'GET', ...READ },
            { url: `${API}/outing-memories`, method: 'GET', ...READ },
            { url: `${API}/outings/${OUTING_ID}`, method: 'GET', ...READ },
        ]);
    });

    it('creates and edits with the details whole (R1, R3)', async () => {
        fakeFetch.givenResponse(201, JSON.stringify(AN_OUTING));
        const created = { ...DETAILS, visibility: 'SHARED' as const };
        await anOutingsGateway().create(created);
        await anOutingsGateway().edit(OUTING_ID, DETAILS);
        expect(fakeFetch.calls).toEqual([
            { url: `${API}/outings`, method: 'POST', ...sent(created) },
            {
                url: `${API}/outings/${OUTING_ID}`,
                method: 'PATCH',
                ...sent(DETAILS),
            },
        ]);
    });

    it('shares, makes private, revisits, and deletes from a 204 (R1, R2, R14)', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(AN_OUTING));
        await anOutingsGateway().share(OUTING_ID);
        await anOutingsGateway().makePrivate(OUTING_ID);
        await anOutingsGateway().revisit(OUTING_ID);
        fakeFetch.givenResponse(204, '');
        await expect(anOutingsGateway().delete(OUTING_ID)).resolves.toEqual(
            ok(null),
        );
        expect(
            fakeFetch.calls.map(({ url, method }) => `${method} ${url}`),
        ).toEqual([
            `POST ${API}/outings/${OUTING_ID}/share`,
            `POST ${API}/outings/${OUTING_ID}/make-private`,
            `POST ${API}/outings/${OUTING_ID}/revisit`,
            `DELETE ${API}/outings/${OUTING_ID}`,
        ]);
    });

    it('marks done and corrects a memory (R12)', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_DONE_OUTING));
        await expect(
            anOutingsGateway().markDone(OUTING_ID, DONE),
        ).resolves.toEqual(ok(A_DONE_OUTING));
        await anOutingsGateway().editMemory(OUTING_ID, MEMORY_ID, MEMORY);
        expect(fakeFetch.calls).toEqual([
            {
                url: `${API}/outings/${OUTING_ID}/done`,
                method: 'POST',
                ...sent(DONE),
            },
            {
                url: `${API}/outings/${OUTING_ID}/memories/${MEMORY_ID}`,
                method: 'PATCH',
                ...sent(MEMORY),
            },
        ]);
    });

    it('returns the other partner refusing to make it private with its backend code (R2)', async () => {
        const code = OutingsExceptionCodeEnum.OUTING_RESERVED_TO_OWNER;
        fakeFetch.givenResponse(403, anApiRefusal(403, code));
        await expect(
            anOutingsGateway().makePrivate(OUTING_ID),
        ).resolves.toEqual(
            fail({
                code: ApiErrorCodeEnum.FORBIDDEN,
                message: 'Refused',
                backendCode: code,
            }),
        );
    });

    it('refuses a request outside its contract without calling the API', async () => {
        const results = await Promise.all([
            anOutingsGateway().create({
                ...DETAILS,
                name: ' ',
                visibility: 'SHARED',
            }),
            anOutingsGateway().markDone(OUTING_ID, {
                day: 'hier',
                note: null,
                visibility: 'SHARED',
            }),
        ]);
        expect(
            results.map(
                (result) => result.success === false && result.error.code,
            ),
        ).toEqual([
            ApiErrorCodeEnum.VALIDATION_ERROR,
            ApiErrorCodeEnum.VALIDATION_ERROR,
        ]);
        expect(fakeFetch.calls).toEqual([]);
    });

    it('calls nothing without a session', async () => {
        const result = await anOutingsGateway(null).listPlanned();
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.UNAUTHORIZED,
        );
        expect(fakeFetch.calls).toEqual([]);
    });
});
