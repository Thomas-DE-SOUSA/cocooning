import type { PrismaService } from '@cocooning/couple-prisma/nest';

export type TestOutingLabel = {
    readonly outingLabelId: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly name: string;
    readonly color: string;
    readonly kind: string;
    readonly createdAt: Date;
    readonly deletedAt: Date | null;
};

export type TestOuting = {
    readonly outingId: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly labelId: string;
    readonly name: string;
    readonly areaKind: string | null;
    readonly visibility: string;
    readonly status: string;
    readonly createdAt: Date;
    readonly deletedAt: Date | null;
};

export type TestOutingMemory = {
    readonly outingMemoryId: string;
    readonly coupleId: string;
    readonly outingId: string;
    readonly day: string;
    readonly recordedAt: Date;
};

// Rows written as stored, without the domain: a spec can seed what the API could never write (an unknown kind or status).
export async function createTestOutingLabels(
    prisma: PrismaService,
    labels: ReadonlyArray<TestOutingLabel>,
): Promise<void> {
    await prisma.includingDeleted.outingLabel.createMany({
        data: labels.map(({ outingLabelId, ...label }) => ({
            ...label,
            id: outingLabelId,
            version: 1,
            updatedAt: label.createdAt,
        })),
    });
}

export async function createTestOutings(
    prisma: PrismaService,
    outings: ReadonlyArray<TestOuting>,
): Promise<void> {
    await prisma.includingDeleted.outing.createMany({
        data: outings.map(({ outingId, ...outing }) => ({
            ...outing,
            id: outingId,
            version: 1,
            updatedAt: outing.createdAt,
        })),
    });
}

// Days YYYY-MM-DD written at midnight UTC, as the adapter writes them.
export async function createTestOutingMemories(
    prisma: PrismaService,
    memories: ReadonlyArray<TestOutingMemory>,
): Promise<void> {
    await prisma.includingDeleted.outingMemory.createMany({
        data: memories.map(({ outingMemoryId, day, ...memory }) => ({
            ...memory,
            id: outingMemoryId,
            day: new Date(`${day}T00:00:00.000Z`),
            note: null,
        })),
    });
}
