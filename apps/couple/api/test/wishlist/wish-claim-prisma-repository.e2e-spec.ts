import type { INestApplication } from '@nestjs/common';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import {
    createTestWishClaims,
    createTestWishes,
    type TestWishClaim,
    truncateAllTables,
} from '@cocooning/couple-e2e-shared/fixtures';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    type Wish,
    WishClaim,
    WishClaimRepository,
    WishRepository,
} from '@cocooning/couple-server-business-logic/wishlist';
import { closeTestApp, createTestApp } from '../shared/app/create-test-app';
import {
    COUPLE_ID,
    NOW,
    OTHER_COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
} from './wishlist-test-data';

const WISH_ID = '01936b2e-7c4a-7000-8000-0000000003a1';
const FREED_WISH_ID = '01936b2e-7c4a-7000-8000-0000000003a2';

const aClaim = (
    suffix: string,
    overrides: Partial<TestWishClaim>,
): TestWishClaim => ({
    wishClaimId: `01936b2e-7c4a-7000-8000-0000000004${suffix}`,
    coupleId: COUPLE_ID,
    ownerId: PARTNER_B,
    wishId: WISH_ID,
    purchased: false,
    createdAt: NOW,
    deletedAt: null,
    ...overrides,
});

const LIVE = aClaim('b1', {});
const WITHDRAWN = aClaim('b2', { wishId: FREED_WISH_ID, deletedAt: NOW });

describe('Feature: the Prisma adapter of WishClaimRepository', () => {
    let app: INestApplication;
    let repository: WishClaimRepository;

    beforeAll(async () => {
        app = await createTestApp({ controllers: [], overrides: [] });
        repository = app.get(WishClaimRepository);
    });
    afterAll(() => closeTestApp(app));
    beforeEach(async () => {
        const prisma = app.get(PrismaService);
        await truncateAllTables(prisma);
        await createTestWishes(
            prisma,
            [WISH_ID, FREED_WISH_ID].map((wishId) => ({
                wishId,
                coupleId: COUPLE_ID,
                ownerId: PARTNER_A,
                title: 'Écharpe',
                desireLevel: 'MEDIUM',
                desireRank: 1,
                status: 'AVAILABLE',
                createdAt: NOW,
                deletedAt: null,
            })),
        );
        await createTestWishClaims(prisma, [LIVE, WITHDRAWN]);
    });

    const wish = async (wishId: string) =>
        (await app.get(WishRepository).findById(COUPLE_ID, wishId)) as Wish;

    it('reads a claim for its giver only (R7)', async () => {
        await expect(
            repository.findOwnByWish(COUPLE_ID, PARTNER_B, WISH_ID),
        ).resolves.not.toBeNull();
        await expect(
            repository.findOwnByWish(COUPLE_ID, PARTNER_A, WISH_ID),
        ).resolves.toBeNull();
        await expect(
            repository.findClaimedWishIdsOf(COUPLE_ID, PARTNER_B),
        ).resolves.toEqual([WISH_ID]);
        await expect(
            repository.findClaimedWishIdsOf(COUPLE_ID, PARTNER_A),
        ).resolves.toEqual([]);
        expect(await repository.findAllOwn(COUPLE_ID, PARTNER_B)).toHaveLength(
            1,
        );
    });

    it('gives nothing to another couple (core.md rule 27)', async () => {
        await expect(
            repository.findByWish(OTHER_COUPLE_ID, WISH_ID),
        ).resolves.toBeNull();
        await expect(
            repository.findOwnByWish(OTHER_COUPLE_ID, PARTNER_B, WISH_ID),
        ).resolves.toBeNull();
    });

    it('maps the partial unique index to WISH_CLAIM_ALREADY_TAKEN, and lets a withdrawn wish be claimed again', async () => {
        await expect(
            repository.save(
                WishClaim.create(
                    { ownerId: PARTNER_B, wish: await wish(WISH_ID) },
                    NOW,
                ),
            ),
        ).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_CLAIM_ALREADY_TAKEN,
        });
        await repository.save(
            WishClaim.create(
                { ownerId: PARTNER_B, wish: await wish(FREED_WISH_ID) },
                NOW,
            ),
        );
        await expect(
            repository.findByWish(COUPLE_ID, FREED_WISH_ID),
        ).resolves.not.toBeNull();
    });

    it('refuses a stale version with WISH_CLAIM_VERSION_CONFLICT', async () => {
        const first = (await repository.findByWish(
            COUPLE_ID,
            WISH_ID,
        )) as WishClaim;
        const second = (await repository.findByWish(
            COUPLE_ID,
            WISH_ID,
        )) as WishClaim;
        first.markPurchased(true, NOW);
        second.withdraw(NOW);
        await repository.save(first);
        await expect(repository.save(second)).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_CLAIM_VERSION_CONFLICT,
        });
    });
});
