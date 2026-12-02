import type { INestApplication } from '@nestjs/common';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import {
    createTestWishes,
    type TestWish,
    truncateAllTables,
} from '@cocooning/couple-e2e-shared/fixtures';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    type Wish,
    WishRepository,
} from '@cocooning/couple-server-business-logic/wishlist';
import { closeTestApp, createTestApp } from '../shared/app/create-test-app';
import {
    COUPLE_ID,
    NOW,
    OTHER_COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
} from './wishlist-test-data';

const LATER = new Date(NOW.getTime() + 60_000);

const aWish = (suffix: string, overrides: Partial<TestWish>): TestWish => ({
    wishId: `01936b2e-7c4a-7000-8000-0000000002${suffix}`,
    coupleId: COUPLE_ID,
    ownerId: PARTNER_A,
    title: 'Écharpe',
    desireLevel: 'MEDIUM',
    desireRank: 1,
    status: 'AVAILABLE',
    createdAt: NOW,
    deletedAt: null,
    ...overrides,
});

const OLD_MEDIUM = aWish('a1', { title: 'Ancienne' });
const NEW_MEDIUM = aWish('a2', { title: 'Récente', createdAt: LATER });
const LOW = aWish('a3', {
    title: 'Petite',
    desireLevel: 'LOW',
    desireRank: 2,
    createdAt: LATER,
});
const HIGH = aWish('a4', {
    title: 'Coup de cœur',
    desireLevel: 'HIGH',
    desireRank: 0,
});
const OF_B = aWish('b1', { title: 'De B', ownerId: PARTNER_B });
const DELETED = aWish('a5', { title: 'Supprimée', deletedAt: NOW });
const OF_ANOTHER_COUPLE = aWish('c1', {
    title: 'Autre couple',
    coupleId: OTHER_COUPLE_ID,
    ownerId: STRANGER,
});
const CORRUPTED = aWish('e1', { title: 'Abîmée', desireLevel: 'URGENT' });

describe('Feature: the Prisma adapter of WishRepository', () => {
    let app: INestApplication;
    let repository: WishRepository;

    beforeAll(async () => {
        app = await createTestApp({ controllers: [], overrides: [] });
        repository = app.get(WishRepository);
    });
    afterAll(() => closeTestApp(app));
    beforeEach(async () => {
        const prisma = app.get(PrismaService);
        await truncateAllTables(prisma);
        await createTestWishes(prisma, [
            OLD_MEDIUM,
            NEW_MEDIUM,
            LOW,
            HIGH,
            OF_B,
            DELETED,
            OF_ANOTHER_COUPLE,
        ]);
    });

    const titlesOf = (wishes: ReadonlyArray<Wish>) =>
        wishes.map((wish) => wish.toSnapshot().title);

    it('reads the live wishes of their author in the order of R4', async () => {
        expect(
            titlesOf(await repository.findAllOf(COUPLE_ID, PARTNER_A)),
        ).toEqual(['Coup de cœur', 'Récente', 'Ancienne', 'Petite']);
    });

    it('reads the partner’s wishes, and wishes by identifiers, in the same order', async () => {
        expect(
            titlesOf(await repository.findAllOfPartner(COUPLE_ID, PARTNER_B)),
        ).toEqual(['Coup de cœur', 'Récente', 'Ancienne', 'Petite']);
        expect(
            titlesOf(
                await repository.findByIds(COUPLE_ID, [
                    LOW.wishId,
                    HIGH.wishId,
                    DELETED.wishId,
                ]),
            ),
        ).toEqual(['Coup de cœur', 'Petite']);
    });

    it('gives nothing to another couple (core.md rule 27)', async () => {
        await expect(
            repository.findById(OTHER_COUPLE_ID, HIGH.wishId),
        ).resolves.toBeNull();
        expect(
            titlesOf(
                await repository.findByIds(OTHER_COUPLE_ID, [HIGH.wishId]),
            ),
        ).toEqual([]);
        expect(
            titlesOf(
                await repository.findAllOfPartner(OTHER_COUPLE_ID, STRANGER),
            ),
        ).toEqual([]);
    });

    it('refuses a stale version with WISH_VERSION_CONFLICT', async () => {
        const first = (await repository.findById(
            COUPLE_ID,
            HIGH.wishId,
        )) as Wish;
        const second = (await repository.findById(
            COUPLE_ID,
            HIGH.wishId,
        )) as Wish;
        first.setAside(PARTNER_A, null, NOW);
        second.delete(PARTNER_A, null, NOW);
        await repository.save(first);
        await expect(repository.save(second)).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_VERSION_CONFLICT,
        });
    });

    it('answers WISH_DATA_CORRUPTED on an unknown level', async () => {
        await createTestWishes(app.get(PrismaService), [CORRUPTED]);
        await expect(
            repository.findById(COUPLE_ID, CORRUPTED.wishId),
        ).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_DATA_CORRUPTED,
        });
    });

    it('stores the photo of a wish and reads it back', async () => {
        const wish = (await repository.findById(
            COUPLE_ID,
            HIGH.wishId,
        )) as Wish;
        wish.replacePhoto(PARTNER_A, 'image/webp', LATER);
        await repository.save(wish);
        const stored = await repository.findById(COUPLE_ID, HIGH.wishId);
        expect(stored?.photo).toEqual(wish.photo);
        expect(stored?.photo).toMatchObject({ contentType: 'image/webp' });
    });

    it.each([
        [
            'a photo id without its type',
            {
                photoId: '01936b2e-7c4a-7000-8000-0000000003a1',
                photoContentType: null,
            },
        ],
        [
            'a type without photo id',
            { photoId: null, photoContentType: 'image/jpeg' },
        ],
        [
            'an unknown photo type',
            {
                photoId: '01936b2e-7c4a-7000-8000-0000000003a1',
                photoContentType: 'image/gif',
            },
        ],
    ])('answers WISH_DATA_CORRUPTED on %s', async (_label, columns) => {
        await app.get(PrismaService).includingDeleted.wish.updateMany({
            where: { coupleId: COUPLE_ID, id: HIGH.wishId },
            data: columns,
        });
        await expect(
            repository.findById(COUPLE_ID, HIGH.wishId),
        ).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_DATA_CORRUPTED,
        });
    });
});
