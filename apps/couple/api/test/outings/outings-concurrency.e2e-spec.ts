import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingsTestApp } from './outings-test-app';
import { PARTNER_A, PARTNER_B, aWalk } from './outings-test-data';

describe('Feature: two partners change the same date at once', () => {
    const outings = new OutingsTestApp();

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(() => outings.reset());

    it('keeps one change: the other answers 409 OUTING_VERSION_CONFLICT or sees the date done', async () => {
        const label = (await outings.starterLabelIds(PARTNER_A))['Bar'] ?? '';
        const outingId = await outings.createdId(PARTNER_A, aWalk(label));
        const responses = await Promise.all([
            outings.markDone(PARTNER_A, outingId),
            outings.markDone(PARTNER_B, outingId),
        ]);
        expect(responses.map(({ status }) => status).sort()).toEqual([
            200, 409,
        ]);
        const loser = responses.find(({ status }) => status === 409);
        expect([
            OutingsExceptionCodeEnum.OUTING_VERSION_CONFLICT,
            OutingsExceptionCodeEnum.OUTING_STATUS_INVALID,
        ]).toContain((loser?.body as { code: string }).code);
        expect(
            await outings.prisma.current.outingMemory.count({
                where: { outingId },
            }),
        ).toBe(1);
    });
});
