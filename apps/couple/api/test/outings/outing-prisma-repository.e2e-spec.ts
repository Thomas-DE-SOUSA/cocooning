import type { INestApplication } from '@nestjs/common';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    createTestOutingLabels,
    createTestOutingMemories,
    createTestOutings,
    type TestOuting,
    truncateAllTables,
} from '@cocooning/couple-e2e-shared/fixtures';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    type Outing,
    OutingRepository,
} from '@cocooning/couple-server-business-logic/outings';
import { closeTestApp, createTestApp } from '../shared/app/create-test-app';
import {
    COUPLE_ID,
    NOW,
    OTHER_COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
} from './outings-test-data';

const LATER = new Date(NOW.getTime() + 60_000);
const LABEL_ID = '01936b2e-7c4a-7000-8000-0000000001b1';
const OTHER_LABEL_ID = '01936b2e-7c4a-7000-8000-0000000001b2';

const anOuting = (
    suffix: string,
    overrides: Partial<TestOuting>,
): TestOuting => ({
    outingId: `01936b2e-7c4a-7000-8000-0000000002${suffix}`,
    coupleId: COUPLE_ID,
    ownerId: PARTNER_A,
    labelId: LABEL_ID,
    name: 'Sortie',
    areaKind: null,
    visibility: 'SHARED',
    status: 'PLANNED',
    createdAt: NOW,
    deletedAt: null,
    ...overrides,
});

const SHARED = anOuting('a1', { name: 'Commun' });
const PRIVATE_OF_A = anOuting('a2', {
    name: 'Secret de A',
    visibility: 'PRIVATE',
    createdAt: LATER,
});
const PRIVATE_OF_B = anOuting('a3', {
    name: 'Secret de B',
    ownerId: PARTNER_B,
    visibility: 'PRIVATE',
});
const DELETED = anOuting('a4', { name: 'Supprimé', deletedAt: NOW });
const DONE_EARLY = anOuting('a5', { name: 'Fait tôt', status: 'DONE' });
const DONE_LATE = anOuting('a6', { name: 'Fait tard', status: 'DONE' });
const OF_ANOTHER_COUPLE = anOuting('c1', {
    coupleId: OTHER_COUPLE_ID,
    ownerId: STRANGER,
    labelId: OTHER_LABEL_ID,
    name: 'Autre couple',
});
const CORRUPTED = anOuting('e1', { name: 'Abîmé', areaKind: 'MOON' });

const label = (outingLabelId: string, coupleId: string, ownerId: string) => ({
    outingLabelId,
    coupleId,
    ownerId,
    name: 'Bar',
    color: 'PLUM',
    kind: 'CUSTOM',
    createdAt: NOW,
    deletedAt: null,
});

describe('Feature: the Prisma adapter of OutingRepository', () => {
    let app: INestApplication;
    let repository: OutingRepository;

    beforeAll(async () => {
        app = await createTestApp({ controllers: [], overrides: [] });
        repository = app.get(OutingRepository);
    });
    afterAll(() => closeTestApp(app));
    beforeEach(async () => {
        const prisma = app.get(PrismaService);
        await truncateAllTables(prisma);
        await createTestOutingLabels(prisma, [
            label(LABEL_ID, COUPLE_ID, PARTNER_A),
            label(OTHER_LABEL_ID, OTHER_COUPLE_ID, STRANGER),
        ]);
        await createTestOutings(prisma, [
            SHARED,
            PRIVATE_OF_A,
            PRIVATE_OF_B,
            DELETED,
            DONE_EARLY,
            DONE_LATE,
            OF_ANOTHER_COUPLE,
        ]);
        await createTestOutingMemories(prisma, [
            {
                outingMemoryId: '01936b2e-7c4a-7000-8000-0000000003a1',
                coupleId: COUPLE_ID,
                outingId: DONE_EARLY.outingId,
                day: '2026-10-01',
                recordedAt: NOW,
            },
            {
                outingMemoryId: '01936b2e-7c4a-7000-8000-0000000003a2',
                coupleId: COUPLE_ID,
                outingId: DONE_LATE.outingId,
                day: '2026-11-01',
                recordedAt: NOW,
            },
        ]);
    });

    const namesOf = (outings: ReadonlyArray<Outing>) =>
        outings.map((outing) => outing.toSnapshot().name);

    it('reads what the reader sees, the newest first, and « Souvenirs » by the most recent memory', async () => {
        expect(
            namesOf(
                await repository.findVisibleByStatus(
                    COUPLE_ID,
                    PARTNER_A,
                    'PLANNED',
                ),
            ),
        ).toEqual(['Secret de A', 'Commun']);
        expect(
            namesOf(
                await repository.findVisibleByStatus(
                    COUPLE_ID,
                    PARTNER_B,
                    'PLANNED',
                ),
            ),
        ).toEqual(['Secret de B', 'Commun']);
        const done = await repository.findVisibleByStatus(
            COUPLE_ID,
            PARTNER_A,
            'DONE',
        );
        expect(namesOf(done)).toEqual(['Fait tard', 'Fait tôt']);
        expect(done[0]?.toSnapshot().memories).toEqual([
            {
                id: '01936b2e-7c4a-7000-8000-0000000003a2',
                day: '2026-11-01',
                note: null,
                recordedAt: NOW.toISOString(),
                photo: null,
            },
        ]);
    });

    it('never finds nor counts the other partner’s private date (R1), nor a deleted one', async () => {
        await expect(
            repository.findVisibleById(
                COUPLE_ID,
                PARTNER_B,
                PRIVATE_OF_A.outingId,
            ),
        ).resolves.toBeNull();
        await expect(
            repository.findVisibleById(COUPLE_ID, PARTNER_A, DELETED.outingId),
        ).resolves.toBeNull();
        await expect(
            repository.countVisibleWithLabel(COUPLE_ID, PARTNER_A, LABEL_ID),
        ).resolves.toBe(4);
        await expect(
            repository.countVisibleWithLabel(COUPLE_ID, PARTNER_B, LABEL_ID),
        ).resolves.toBe(4);
    });

    it('gives nothing to another couple (core.md rule 27)', async () => {
        await expect(
            repository.findVisibleById(
                OTHER_COUPLE_ID,
                STRANGER,
                SHARED.outingId,
            ),
        ).resolves.toBeNull();
        expect(
            namesOf(
                await repository.findVisibleByStatus(
                    OTHER_COUPLE_ID,
                    STRANGER,
                    'PLANNED',
                ),
            ),
        ).toEqual(['Autre couple']);
        await expect(
            repository.countVisibleWithLabel(
                OTHER_COUPLE_ID,
                STRANGER,
                LABEL_ID,
            ),
        ).resolves.toBe(0);
    });

    it('refuses a stale version with OUTING_VERSION_CONFLICT', async () => {
        const read = () =>
            repository.findVisibleById(COUPLE_ID, PARTNER_A, SHARED.outingId);
        const first = (await read()) as Outing;
        const second = (await read()) as Outing;
        first.share(PARTNER_A, NOW);
        second.delete(PARTNER_B, NOW);
        await repository.save(first);
        await expect(repository.save(second)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_VERSION_CONFLICT,
        });
    });

    it('answers OUTING_DATA_CORRUPTED on an unknown area', async () => {
        await createTestOutings(app.get(PrismaService), [CORRUPTED]);
        await expect(
            repository.findVisibleById(
                COUPLE_ID,
                PARTNER_A,
                CORRUPTED.outingId,
            ),
        ).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_DATA_CORRUPTED,
        });
    });

    it.each([
        [
            'a photo id without its type',
            { photoId: '01936b2e-7c4a-7000-8000-0000000004a1' },
        ],
        ['a photo type without its id', { photoContentType: 'image/jpeg' }],
        [
            'an unknown photo type',
            {
                photoId: '01936b2e-7c4a-7000-8000-0000000004a1',
                photoContentType: 'image/gif',
            },
        ],
    ])('answers OUTING_DATA_CORRUPTED on %s', async (_label, photo) => {
        const prisma = app.get(PrismaService);
        await prisma.includingDeleted.outing.update({
            where: { id: SHARED.outingId },
            data: photo,
        });
        await expect(
            repository.findVisibleById(COUPLE_ID, PARTNER_A, SHARED.outingId),
        ).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_DATA_CORRUPTED,
        });
    });
});
