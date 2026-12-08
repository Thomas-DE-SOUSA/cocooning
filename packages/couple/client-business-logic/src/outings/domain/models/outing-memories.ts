import type { OutingResponse } from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';

type Remembered = Pick<OutingResponse, 'memories' | 'visibility'>;

export type OutingMemoriesSummary<T extends Remembered> = {
    readonly sharedMemoryCount: number;
    readonly privateMemoryCount: number;
    readonly outings: readonly T[];
};

const NO_DAY = '';

// Days are written YYYY-MM-DD: the text order is the calendar order.
const latestDayOf = ({ memories }: Remembered): string =>
    memories.reduce((latest, { day }) => (day > latest ? day : latest), NO_DAY);

const byLatestMemory = (one: Remembered, other: Remembered): number =>
    latestDayOf(other).localeCompare(latestDayOf(one));

const countMemories = (outings: readonly Remembered[]): number =>
    outings.reduce((count, { memories }) => count + memories.length, 0);

const isPrivate = ({ visibility }: Remembered): boolean =>
    visibility === OutingVisibilityEnum.PRIVATE;

// R12, R13: « Souvenirs », the dates done from the most recent memory to the oldest, and how many memories we have
// together and how many are mine alone: a date done twice counts twice.
export const presentOutingMemories = <T extends Remembered>(
    outings: readonly T[],
): OutingMemoriesSummary<T> => ({
    sharedMemoryCount: countMemories(
        outings.filter((outing) => !isPrivate(outing)),
    ),
    privateMemoryCount: countMemories(outings.filter(isPrivate)),
    outings: [...outings].sort(byLatestMemory),
});
