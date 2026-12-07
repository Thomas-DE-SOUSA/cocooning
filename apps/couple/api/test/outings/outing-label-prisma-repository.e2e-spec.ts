import type { INestApplication } from '@nestjs/common';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    createTestOutingLabels,
    type TestOutingLabel,
    truncateAllTables,
} from '@cocooning/couple-e2e-shared/fixtures';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    OutingLabel,
    OutingLabelRepository,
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

const aLabel = (
    suffix: string,
    overrides: Partial<TestOutingLabel>,
): TestOutingLabel => ({
    outingLabelId: `01936b2e-7c4a-7000-8000-0000000001${suffix}`,
    coupleId: COUPLE_ID,
    ownerId: PARTNER_A,
    name: 'Bar',
    color: 'PLUM',
    kind: 'CUSTOM',
    createdAt: NOW,
    deletedAt: null,
    ...overrides,
});

const RESTAURANT = aLabel('a1', {
    name: 'Restaurant',
    color: 'ROSE',
    kind: 'RESTAURANT',
});
const CONCERT = aLabel('a2', {
    name: 'Concert',
    ownerId: PARTNER_B,
    createdAt: LATER,
});
const DELETED = aLabel('a3', { name: 'Ancienne', deletedAt: NOW });
const OF_ANOTHER_COUPLE = aLabel('c1', {
    coupleId: OTHER_COUPLE_ID,
    ownerId: STRANGER,
    name: 'Autre couple',
});
const CORRUPTED = aLabel('e1', { name: 'Abîmée', kind: 'CINEMA' });

describe('Feature: the Prisma adapter of OutingLabelRepository', () => {
    let app: INestApplication;
    let repository: OutingLabelRepository;

    beforeAll(async () => {
        app = await createTestApp({ controllers: [], overrides: [] });
        repository = app.get(OutingLabelRepository);
    });
    afterAll(() => closeTestApp(app));
    beforeEach(async () => {
        const prisma = app.get(PrismaService);
        await truncateAllTables(prisma);
        await createTestOutingLabels(prisma, [
            CONCERT,
            RESTAURANT,
            DELETED,
            OF_ANOTHER_COUPLE,
        ]);
    });

    const namesOf = (labels: ReadonlyArray<OutingLabel>) =>
        labels.map((label) => label.toSnapshot().name);

    it('reads the live labels of the couple in creation order, and counts them', async () => {
        expect(namesOf(await repository.findAll(COUPLE_ID))).toEqual([
            'Restaurant',
            'Concert',
        ]);
        await expect(repository.countLive(COUPLE_ID)).resolves.toBe(2);
        await expect(
            repository.findById(COUPLE_ID, DELETED.outingLabelId),
        ).resolves.toBeNull();
    });

    it('gives nothing to another couple (core.md rule 27)', async () => {
        await expect(
            repository.findById(OTHER_COUPLE_ID, CONCERT.outingLabelId),
        ).resolves.toBeNull();
        expect(namesOf(await repository.findAll(OTHER_COUPLE_ID))).toEqual([
            'Autre couple',
        ]);
    });

    it('refuses a second live Restaurant with OUTING_LABEL_VERSION_CONFLICT, and writes nothing of the set', async () => {
        const starter = OutingLabel.createStarterSet(COUPLE_ID, PARTNER_A, NOW);
        await expect(repository.saveAll(starter)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_LABEL_VERSION_CONFLICT,
        });
        await expect(repository.countLive(COUPLE_ID)).resolves.toBe(2);
    });

    it('refuses a stale version with OUTING_LABEL_VERSION_CONFLICT', async () => {
        const read = async () =>
            (await repository.findById(
                COUPLE_ID,
                CONCERT.outingLabelId,
            )) as OutingLabel;
        const first = await read();
        const second = await read();
        first.delete(PARTNER_A, NOW);
        second.delete(PARTNER_B, NOW);
        await repository.save(first);
        await expect(repository.save(second)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_LABEL_VERSION_CONFLICT,
        });
    });

    it('answers OUTING_LABEL_DATA_CORRUPTED on an unknown kind', async () => {
        await createTestOutingLabels(app.get(PrismaService), [CORRUPTED]);
        await expect(
            repository.findById(COUPLE_ID, CORRUPTED.outingLabelId),
        ).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_LABEL_DATA_CORRUPTED,
        });
    });
});
