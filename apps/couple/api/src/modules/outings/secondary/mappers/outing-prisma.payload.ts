import type { Prisma } from '@cocooning/couple-prisma/client';

// A date and its memories, the most recent first (R12).
export const OUTING_INCLUDE = {
    memories: {
        orderBy: [{ day: 'desc' }, { recordedAt: 'desc' }, { id: 'desc' }],
    },
} as const satisfies Prisma.OutingInclude;

export type OutingRow = Prisma.OutingGetPayload<{
    include: typeof OUTING_INCLUDE;
}>;
