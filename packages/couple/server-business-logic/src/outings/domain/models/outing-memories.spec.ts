import type { OutingMemorySnapshot } from './outing-memory.entity';
import { byLatestMemory, byMostRecentMemory } from './outing-memories';
import type { OutingSnapshot } from './outing.aggregate.type';

const memory = (
    id: string,
    day: string,
    recordedAt: string,
): OutingMemorySnapshot => ({ id, day, note: null, recordedAt, photo: null });

const outing = (
    id: string,
    createdAt: string,
    memories: ReadonlyArray<OutingMemorySnapshot>,
) =>
    ({
        id,
        memories,
        metadata: { createdAt, updatedAt: createdAt, deletedAt: null },
    }) as unknown as OutingSnapshot;

describe('Feature: the order of the memories (R12)', () => {
    it('puts the most recent day first, then the last recorded, then the last identifier', () => {
        const sorted = [
            memory('a', '2026-12-01', '2026-12-01T10:00:00.000Z'),
            memory('b', '2026-12-02', '2026-12-01T10:00:00.000Z'),
            memory('c', '2026-12-01', '2026-12-03T10:00:00.000Z'),
            memory('d', '2026-12-01', '2026-12-01T10:00:00.000Z'),
        ].sort(byMostRecentMemory);
        expect(sorted.map(({ id }) => id)).toEqual(['b', 'c', 'd', 'a']);
    });

    it('orders « Souvenirs » by the most recent memory, then the newest date', () => {
        const recent = memory('m1', '2026-12-05', '2026-12-05T10:00:00.000Z');
        const sorted = [
            outing('o1', '2026-12-01T10:00:00.000Z', []),
            outing('o2', '2026-12-01T10:00:00.000Z', [recent]),
            outing('o3', '2026-12-02T10:00:00.000Z', []),
            outing('o4', '2026-12-01T10:00:00.000Z', []),
        ].sort(byLatestMemory);
        expect(sorted.map(({ id }) => id)).toEqual(['o2', 'o3', 'o4', 'o1']);
    });
});
