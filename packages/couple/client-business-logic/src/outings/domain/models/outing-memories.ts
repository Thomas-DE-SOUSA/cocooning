import type { OutingResponse } from '@cocooning/couple-contract/outings';

type Remembered = Pick<OutingResponse, 'memories'>;

export type OutingMemoriesSummary<T extends Remembered> = {
    readonly memoryCount: number;
    readonly outings: readonly T[];
};

const NO_DAY = '';

// Days are written YYYY-MM-DD: the text order is the calendar order.
const latestDayOf = ({ memories }: Remembered): string =>
    memories.reduce((latest, { day }) => (day > latest ? day : latest), NO_DAY);

const byLatestMemory = (one: Remembered, other: Remembered): number =>
    latestDayOf(other).localeCompare(latestDayOf(one));

// R12: « Souvenirs », the dates done from the most recent memory to the oldest, and how many memories we have
// together: a date done twice counts twice.
export const presentOutingMemories = <T extends Remembered>(
    outings: readonly T[],
): OutingMemoriesSummary<T> => ({
    memoryCount: outings.reduce(
        (count, { memories }) => count + memories.length,
        0,
    ),
    outings: [...outings].sort(byLatestMemory),
});
