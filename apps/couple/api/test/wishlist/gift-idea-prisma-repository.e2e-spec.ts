import type { INestApplication } from '@nestjs/common';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import {
    createTestGiftIdeas,
    type TestGiftIdea,
    truncateAllTables,
} from '@cocooning/couple-e2e-shared/fixtures';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    type GiftIdea,
    GiftIdeaRepository,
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

const anIdea = (
    suffix: string,
    overrides: Partial<TestGiftIdea>,
): TestGiftIdea => ({
    giftIdeaId: `01936b2e-7c4a-7000-8000-0000000004${suffix}`,
    coupleId: COUPLE_ID,
    ownerId: PARTNER_A,
    title: 'Écharpe',
    desireLevel: 'MEDIUM',
    desireRank: 1,
    planned: false,
    purchased: false,
    createdAt: NOW,
    deletedAt: null,
    ...overrides,
});

const OLD_MEDIUM = anIdea('a1', { title: 'Ancienne' });
const NEW_MEDIUM = anIdea('a2', { title: 'Récente', createdAt: LATER });
const HIGH = anIdea('a3', {
    title: 'Coup de cœur',
    desireLevel: 'HIGH',
    desireRank: 0,
});
const PLANNED = anIdea('a4', {
    title: 'Prévue',
    desireLevel: 'HIGH',
    desireRank: 0,
    planned: true,
    purchased: true,
});
const OF_B = anIdea('b1', { title: 'De B', ownerId: PARTNER_B });
const DELETED = anIdea('a5', { title: 'Supprimée', deletedAt: NOW });
const OF_ANOTHER_COUPLE = anIdea('c1', {
    coupleId: OTHER_COUPLE_ID,
    ownerId: STRANGER,
});
const CORRUPTED = anIdea('e1', { title: 'Abîmée', desireLevel: 'URGENT' });

describe('Feature: the Prisma adapter of GiftIdeaRepository', () => {
    let app: INestApplication;
    let repository: GiftIdeaRepository;

    beforeAll(async () => {
        app = await createTestApp({ controllers: [], overrides: [] });
        repository = app.get(GiftIdeaRepository);
    });
    afterAll(() => closeTestApp(app));
    beforeEach(async () => {
        const prisma = app.get(PrismaService);
        await truncateAllTables(prisma);
        await createTestGiftIdeas(prisma, [
            OLD_MEDIUM,
            NEW_MEDIUM,
            HIGH,
            PLANNED,
            OF_B,
            DELETED,
            OF_ANOTHER_COUPLE,
        ]);
    });

    const titlesOf = (giftIdeas: ReadonlyArray<GiftIdea>) =>
        giftIdeas.map((giftIdea) => giftIdea.toSnapshot().title);

    const loadHigh = async (): Promise<GiftIdea> =>
        (await repository.findOwnById(
            COUPLE_ID,
            PARTNER_A,
            HIGH.giftIdeaId,
        )) as GiftIdea;

    it('reads the live ideas of their author, not planned first, by level, the newest first', async () => {
        expect(
            titlesOf(await repository.findAllOwn(COUPLE_ID, PARTNER_A)),
        ).toEqual(['Coup de cœur', 'Récente', 'Ancienne', 'Prévue']);
    });

    it('gives nothing to the partner nor to another couple (R13, core.md rule 27)', async () => {
        await expect(
            repository.findOwnById(COUPLE_ID, PARTNER_B, HIGH.giftIdeaId),
        ).resolves.toBeNull();
        await expect(
            repository.findOwnById(OTHER_COUPLE_ID, STRANGER, HIGH.giftIdeaId),
        ).resolves.toBeNull();
        expect(
            titlesOf(await repository.findAllOwn(COUPLE_ID, PARTNER_B)),
        ).toEqual(['De B']);
    });

    it('hides a deleted idea', async () => {
        await expect(
            repository.findOwnById(COUPLE_ID, PARTNER_A, DELETED.giftIdeaId),
        ).resolves.toBeNull();
    });

    it('stores its states and photo and reads them back, at the next version', async () => {
        const giftIdea = await loadHigh();
        giftIdea.plan(LATER);
        giftIdea.replacePhoto('image/webp', LATER);
        await repository.save(giftIdea);
        expect((await loadHigh()).toSnapshot()).toEqual({
            ...giftIdea.toSnapshot(),
            version: 2,
        });
    });

    it('refuses a stale version with GIFT_IDEA_VERSION_CONFLICT', async () => {
        const first = await loadHigh();
        const second = await loadHigh();
        first.plan(LATER);
        second.delete(LATER);
        await repository.save(first);
        await expect(repository.save(second)).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.GIFT_IDEA_VERSION_CONFLICT,
        });
    });

    it('refuses a stale save of an idea deleted in between with GIFT_IDEA_VERSION_CONFLICT', async () => {
        const first = await loadHigh();
        const second = await loadHigh();
        first.delete(LATER);
        second.plan(LATER);
        await repository.save(first);
        await expect(repository.save(second)).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.GIFT_IDEA_VERSION_CONFLICT,
        });
    });

    it('answers GIFT_IDEA_DATA_CORRUPTED on an unknown level', async () => {
        await createTestGiftIdeas(app.get(PrismaService), [CORRUPTED]);
        await expect(
            repository.findOwnById(COUPLE_ID, PARTNER_A, CORRUPTED.giftIdeaId),
        ).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.GIFT_IDEA_DATA_CORRUPTED,
        });
    });

    it.each([
        [
            'a photo id without its type',
            {
                photoId: '01936b2e-7c4a-7000-8000-0000000005a1',
                photoContentType: null,
            },
        ],
        [
            'an unknown photo type',
            {
                photoId: '01936b2e-7c4a-7000-8000-0000000005a1',
                photoContentType: 'image/gif',
            },
        ],
    ])('answers GIFT_IDEA_DATA_CORRUPTED on %s', async (_label, columns) => {
        await app.get(PrismaService).includingDeleted.giftIdea.updateMany({
            where: { coupleId: COUPLE_ID, id: HIGH.giftIdeaId },
            data: columns,
        });
        await expect(loadHigh()).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.GIFT_IDEA_DATA_CORRUPTED,
        });
    });
});
