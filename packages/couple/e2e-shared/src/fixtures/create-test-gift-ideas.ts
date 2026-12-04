import type { PrismaService } from '@cocooning/couple-prisma/nest';

export type TestGiftIdea = {
    readonly giftIdeaId: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly title: string;
    readonly desireLevel: string;
    readonly desireRank: number;
    readonly planned: boolean;
    readonly purchased: boolean;
    readonly createdAt: Date;
    readonly deletedAt: Date | null;
};

// Rows written as stored, without the domain: a spec can seed what the API could never write (an unknown level).
export async function createTestGiftIdeas(
    prisma: PrismaService,
    giftIdeas: ReadonlyArray<TestGiftIdea>,
): Promise<void> {
    await prisma.includingDeleted.giftIdea.createMany({
        data: giftIdeas.map(({ giftIdeaId, ...giftIdea }) => ({
            ...giftIdea,
            id: giftIdeaId,
            version: 1,
            updatedAt: giftIdea.createdAt,
        })),
    });
}
