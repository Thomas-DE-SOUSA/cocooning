import type { INestApplication } from '@nestjs/common';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import {
    createTestWishLabels,
    type TestWishLabel,
    truncateAllTables,
} from '@cocooning/couple-e2e-shared/fixtures';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    type WishLabel,
    WishLabelRepository,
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

const aLabel = (
    suffix: string,
    overrides: Partial<TestWishLabel>,
): TestWishLabel => ({
    wishLabelId: `01936b2e-7c4a-7000-8000-0000000001${suffix}`,
    coupleId: COUPLE_ID,
    ownerId: PARTNER_A,
    name: 'Sport',
    color: 'SAGE',
    createdAt: NOW,
    deletedAt: null,
    ...overrides,
});

const SOIREE = aLabel('a2', {
    name: 'Soirée',
    color: 'ROSE',
    createdAt: LATER,
});
const SPORT = aLabel('a1', { ownerId: PARTNER_B });
const DELETED = aLabel('a3', { name: 'Ancienne', deletedAt: NOW });
const OF_ANOTHER_COUPLE = aLabel('c1', {
    coupleId: OTHER_COUPLE_ID,
    ownerId: STRANGER,
    name: 'Autre couple',
});
const CORRUPTED = aLabel('e1', { name: 'Abîmée', color: 'RED' });

describe('Feature: the Prisma adapter of WishLabelRepository', () => {
    let app: INestApplication;
    let repository: WishLabelRepository;

    beforeAll(async () => {
        app = await createTestApp({ controllers: [], overrides: [] });
        repository = app.get(WishLabelRepository);
    });
    afterAll(() => closeTestApp(app));
    beforeEach(async () => {
        const prisma = app.get(PrismaService);
        await truncateAllTables(prisma);
        await createTestWishLabels(prisma, [
            SOIREE,
            SPORT,
            DELETED,
            OF_ANOTHER_COUPLE,
        ]);
    });

    const namesOf = (labels: ReadonlyArray<WishLabel>) =>
        labels.map((label) => label.toSnapshot().name);

    const found = async (wishLabelId: string) => {
        const label = await repository.findById(COUPLE_ID, wishLabelId);
        if (label === null) throw new Error(`${wishLabelId} not found`);
        return label;
    };

    it('reads the live labels of the couple in creation order, and counts them', async () => {
        expect(namesOf(await repository.findAll(COUPLE_ID))).toEqual([
            'Sport',
            'Soirée',
        ]);
        await expect(repository.countLive(COUPLE_ID)).resolves.toBe(2);
        await expect(
            repository.findById(COUPLE_ID, DELETED.wishLabelId),
        ).resolves.toBeNull();
    });

    it('gives nothing to another couple (core.md rule 27)', async () => {
        await expect(
            repository.findById(OTHER_COUPLE_ID, SPORT.wishLabelId),
        ).resolves.toBeNull();
        expect(namesOf(await repository.findAll(OTHER_COUPLE_ID))).toEqual([
            'Autre couple',
        ]);
        await expect(repository.countLive(OTHER_COUPLE_ID)).resolves.toBe(1);
    });

    it('refuses a stale version with WISH_LABEL_VERSION_CONFLICT', async () => {
        const first = await found(SPORT.wishLabelId);
        const second = await found(SPORT.wishLabelId);
        first.delete(PARTNER_A, NOW);
        second.delete(PARTNER_B, NOW);
        await repository.save(first);
        await expect(repository.save(second)).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_LABEL_VERSION_CONFLICT,
        });
    });

    it('answers WISH_LABEL_DATA_CORRUPTED on an unknown colour', async () => {
        await createTestWishLabels(app.get(PrismaService), [CORRUPTED]);
        await expect(
            repository.findById(COUPLE_ID, CORRUPTED.wishLabelId),
        ).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_LABEL_DATA_CORRUPTED,
        });
    });
});
