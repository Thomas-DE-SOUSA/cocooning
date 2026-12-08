import {
    MarkOutingDoneUseCase,
    RevisitOutingUseCase,
} from '@cocooning/couple-client-business-logic/outings';
import {
    A_DONE_OUTING,
    AN_OUTING,
    FakeOutingsGateway,
} from '@cocooning/couple-client-business-logic/testing';
import { ok } from '@cocooning/shared-kernel/utils';
import { actOnOuting, markOutingDone } from './outing-commands.service';

const t = (key: string) => key;
const [MEMORY] = A_DONE_OUTING.memories;
const KNOWN = A_DONE_OUTING.memories.map(
    ({ outingMemoryId }) => outingMemoryId,
);

const codeOf = (result: { success: boolean; error?: { code: string } }) =>
    result.success ? null : result.error?.code;

describe('Feature: the commands of the page of a date sent by the server actions (R12, R14)', () => {
    let outings: FakeOutingsGateway;

    beforeEach(() => {
        outings = new FakeOutingsGateway();
    });

    it('R14: sends « On y retourne » for a valid date id only', async () => {
        const revisit = new RevisitOutingUseCase(outings);

        expect(
            await actOnOuting(AN_OUTING.outingId, (id) => revisit.execute(id)),
        ).toEqual(ok(null));
        expect(
            codeOf(
                await actOnOuting('../outings', (id) => revisit.execute(id)),
            ),
        ).toBe('VALIDATION_ERROR');
        expect(outings.calls).toHaveLength(1);
    });

    it('R12, R13: marks the date done for me alone and gives back the memory it added', async () => {
        const result = await markOutingDone(
            AN_OUTING.outingId,
            { day: '2026-12-06', note: ' Super ' },
            'PRIVATE',
            [],
            { t, markOutingDone: new MarkOutingDoneUseCase(outings) },
        );

        expect(outings.calls).toEqual([
            expect.objectContaining({
                operation: 'markDone',
                request: {
                    day: '2026-12-06',
                    note: 'Super',
                    visibility: 'PRIVATE',
                },
            }),
        ]);
        expect(result).toEqual(ok(MEMORY?.outingMemoryId));
    });

    it('R12: gives back no memory when every memory was known', async () => {
        const result = await markOutingDone(
            AN_OUTING.outingId,
            { day: '2026-12-06', note: '' },
            'SHARED',
            KNOWN,
            { t, markOutingDone: new MarkOutingDoneUseCase(outings) },
        );

        expect(result).toEqual(ok(null));
    });

    it.each([
        ['an invalid day', { day: '2026-13-01', note: '' }, 'SHARED', []],
        ['a missing day', { day: '', note: '' }, 'SHARED', []],
        ['an unknown visibility', { day: '2026-12-06', note: '' }, 'BOTH', []],
        [
            'known memories that are not ids',
            { day: '2026-12-06', note: '' },
            'SHARED',
            ['x'],
        ],
    ])(
        'refuses %s without calling the API',
        async (_label, form, visibility, known) => {
            const result = await markOutingDone(
                AN_OUTING.outingId,
                form,
                visibility,
                known,
                { t, markOutingDone: new MarkOutingDoneUseCase(outings) },
            );

            expect(codeOf(result)).toBe('VALIDATION_ERROR');
            expect(outings.calls).toEqual([]);
        },
    );
});
