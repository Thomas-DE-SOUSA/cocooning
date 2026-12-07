import { OutingsTestApp } from './outings-test-app';
import {
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    aWalk,
    itemsOf,
} from './outings-test-data';

describe('Feature: « Souvenirs », the done dates (R12, R13)', () => {
    const outings = new OutingsTestApp();

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(() => outings.reset());

    it('gives both partners the done dates, the most recent memory first, a private one shared once done', async () => {
        const label = (await outings.starterLabelIds(PARTNER_A))['Expo'] ?? '';
        const older = await outings.createdId(PARTNER_A, {
            ...aWalk(label),
            name: 'Orsay',
        });
        const secret = await outings.createdId(
            PARTNER_A,
            { ...aWalk(label), name: 'Surprise' },
            'PRIVATE',
        );
        await outings.createdId(PARTNER_B, {
            ...aWalk(label),
            name: 'À faire',
        });
        await outings.markDone(PARTNER_B, older, {
            day: '2026-11-01',
            note: null,
        });
        await outings.markDone(PARTNER_A, secret, {
            day: '2026-12-01',
            note: 'Génial',
        });
        const memoriesOf = async (userId: string) => {
            const response = await outings.listMemories(userId);
            expect(response.status).toBe(200);
            return itemsOf(response).map(({ name, visibility, memories }) => [
                name,
                visibility,
                memories.map(({ day, note }) => [day, note]),
            ]);
        };
        const expected = [
            ['Surprise', 'SHARED', [['2026-12-01', 'Génial']]],
            ['Orsay', 'SHARED', [['2026-11-01', null]]],
        ];
        expect(await memoriesOf(PARTNER_B)).toEqual(expected);
        expect(await memoriesOf(PARTNER_A)).toEqual(expected);
        expect(await memoriesOf(STRANGER)).toEqual([]);
    });
});
