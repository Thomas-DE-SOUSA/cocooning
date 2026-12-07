import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingsException } from '../exceptions/outings.exception';
import type {
    OutingMemoryInput,
    OutingSnapshot,
} from './outing.aggregate.type';
import type {
    OutingMemory,
    OutingMemorySnapshot,
} from './outing-memory.entity';

// R12: the most recent day first; on the same day, the last recorded first.
export const byMostRecentMemory = (
    left: OutingMemorySnapshot,
    right: OutingMemorySnapshot,
): number =>
    right.day.localeCompare(left.day) ||
    right.recordedAt.localeCompare(left.recordedAt) ||
    right.id.localeCompare(left.id);

export const sortMemories = (
    memories: ReadonlyArray<OutingMemory>,
): ReadonlyArray<OutingMemory> =>
    [...memories].sort((left, right) =>
        byMostRecentMemory(left.toSnapshot(), right.toSnapshot()),
    );

const findMemory = (
    memories: ReadonlyArray<OutingMemory>,
    outingMemoryId: string,
): OutingMemory => {
    const memory = memories.find((candidate) => candidate.is(outingMemoryId));
    if (memory !== undefined) return memory;
    throw new OutingsException({
        code: OutingsExceptionCodeEnum.OUTING_MEMORY_NOT_FOUND,
        message: 'Outing memory not found',
    });
};

// R12: one memory rewritten in place, the order kept.
export const rewriteMemory = (
    memories: ReadonlyArray<OutingMemory>,
    outingMemoryId: string,
    { day, note }: OutingMemoryInput,
): ReadonlyArray<OutingMemory> => {
    const edited = findMemory(memories, outingMemoryId);
    return sortMemories([
        ...memories.filter((kept) => kept !== edited),
        edited.rewrite(day, note),
    ]);
};

const NO_MEMORY = '';

// « Souvenirs », R12: the date of the most recent memory first, then the newest date.
export const byLatestMemory = (
    left: OutingSnapshot,
    right: OutingSnapshot,
): number =>
    (right.memories[0]?.day ?? NO_MEMORY).localeCompare(
        left.memories[0]?.day ?? NO_MEMORY,
    ) ||
    right.metadata.createdAt.localeCompare(left.metadata.createdAt) ||
    right.id.localeCompare(left.id);
