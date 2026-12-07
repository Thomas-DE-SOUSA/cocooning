import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import type { TestResponse } from '../shared/app/test-client';
import { OutingsTestApp } from './outings-test-app';
import {
    PARTNER_A,
    PARTNER_B,
    aWalk,
    itemsOf,
    outingOf,
    refusal,
} from './outings-test-data';

const NOT_FOUND = refusal(
    404,
    OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
    'Outing not found',
);

describe('Feature: « Mes dates » stay secret (R1, decision 0069)', () => {
    const outings = new OutingsTestApp();
    let body: ReturnType<typeof aWalk>;
    let secret: string;
    let memoryId: string;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        body = aWalk((await outings.starterLabelIds(PARTNER_A))['Bar'] ?? '');
        secret = await outings.createdId(PARTNER_A, body, 'PRIVATE');
        const revisited = await outings.createdId(PARTNER_A, body, 'PRIVATE');
        memoryId =
            outingOf(await outings.markDone(PARTNER_A, revisited)).memories[0]
                ?.outingMemoryId ?? '';
    });

    it('answers 404 to the partner on every route of a private date of the author', async () => {
        const memory = { day: '2026-12-01', note: null };
        const attempts: ReadonlyArray<Promise<TestResponse>> = [
            outings.get(PARTNER_B, secret),
            outings.edit(PARTNER_B, secret, body),
            outings.delete(PARTNER_B, secret),
            outings.share(PARTNER_B, secret),
            outings.makePrivate(PARTNER_B, secret),
            outings.markDone(PARTNER_B, secret),
            outings.revisit(PARTNER_B, secret),
            outings.editMemory(PARTNER_B, secret, memoryId, memory),
        ];
        for (const response of await Promise.all(attempts)) {
            expect(response).toEqual(NOT_FOUND);
        }
        expect((await outings.get(PARTNER_A, secret)).status).toBe(200);
    });

    it('never lists it to the partner', async () => {
        expect(
            itemsOf(await outings.listPlanned(PARTNER_B)).map(
                ({ outingId }) => outingId,
            ),
        ).not.toContain(secret);
        expect(
            itemsOf(await outings.listPlanned(PARTNER_A)).map(
                ({ outingId }) => outingId,
            ),
        ).toContain(secret);
    });
});
