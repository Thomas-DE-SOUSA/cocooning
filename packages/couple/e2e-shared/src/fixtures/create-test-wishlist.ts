import type { PrismaService } from '@cocooning/couple-prisma/nest';

export type TestWish = {
    readonly wishId: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly title: string;
    readonly desireLevel: string;
    readonly desireRank: number;
    readonly status: string;
    readonly createdAt: Date;
    readonly deletedAt: Date | null;
};

export type TestWishClaim = {
    readonly wishClaimId: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly wishId: string;
    readonly purchased: boolean;
    readonly createdAt: Date;
    readonly deletedAt: Date | null;
};

export type TestWishLabel = {
    readonly wishLabelId: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly name: string;
    readonly color: string;
    readonly createdAt: Date;
    readonly deletedAt: Date | null;
};

// Rows written as stored, without the domain: a spec can seed what the API could never write (an unknown level or colour).
export async function createTestWishes(
    prisma: PrismaService,
    wishes: ReadonlyArray<TestWish>,
): Promise<void> {
    await prisma.includingDeleted.wish.createMany({
        data: wishes.map(({ wishId, ...wish }) => ({
            ...wish,
            id: wishId,
            version: 1,
            updatedAt: wish.createdAt,
        })),
    });
}

export async function createTestWishClaims(
    prisma: PrismaService,
    claims: ReadonlyArray<TestWishClaim>,
): Promise<void> {
    await prisma.includingDeleted.wishClaim.createMany({
        data: claims.map(({ wishClaimId, ...claim }) => ({
            ...claim,
            id: wishClaimId,
            version: 1,
            updatedAt: claim.createdAt,
        })),
    });
}

export async function createTestWishLabels(
    prisma: PrismaService,
    labels: ReadonlyArray<TestWishLabel>,
): Promise<void> {
    await prisma.includingDeleted.wishLabel.createMany({
        data: labels.map(({ wishLabelId, ...label }) => ({
            ...label,
            id: wishLabelId,
            version: 1,
            updatedAt: label.createdAt,
        })),
    });
}
