import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingLabelCreatedEvent } from '../../domain/events/outing-label-created.event';
import { OutingLabel } from '../../domain/models/outing-label.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    COUPLE_ID,
    NOW,
    PARTNER_B,
    idOf,
} from '../../__tests__/fixtures/outings-test.data';

describe('Feature: the starter labels of a couple (R7, decision 0069)', () => {
    let ctx: OutingsTestContext;

    beforeEach(() => {
        ctx = new OutingsTestContext();
    });
    afterEach(() => OutingId.resetForTests());

    const createStarter = (context = AS_B) =>
        ctx.createStarterOutingLabelsUseCase().execute(context);

    it('creates Restaurant, Bar, Expo, Voyage and Balade for a couple without labels', async () => {
        const labels = await createStarter();
        expect(
            labels.map(({ name, color, kind }) => [name, color, kind]),
        ).toEqual([
            ['Restaurant', 'ROSE', 'RESTAURANT'],
            ['Bar', 'PLUM', 'CUSTOM'],
            ['Expo', 'SLATE', 'CUSTOM'],
            ['Voyage', 'MINT', 'CUSTOM'],
            ['Balade', 'SAGE', 'CUSTOM'],
        ]);
        expect(ctx.outingLabelRepository.storedSnapshots[0]).toEqual({
            id: idOf(1),
            coupleId: COUPLE_ID,
            ownerId: PARTNER_B,
            name: 'Restaurant',
            color: 'ROSE',
            kind: 'RESTAURANT',
            version: 1,
            metadata: {
                createdAt: NOW.toISOString(),
                updatedAt: NOW.toISOString(),
                deletedAt: null,
            },
        });
        const first = {
            eventId: idOf(2),
            eventName: OutingLabelCreatedEvent.EVENT_NAME,
            aggregateId: idOf(1),
            context: AS_B,
            data: { ownerId: PARTNER_B, color: 'ROSE', kind: 'RESTAURANT' },
            occurredAt: NOW,
        };
        expect(ctx.outingLabelRepository.persistedEvents).toHaveLength(5);
        expect(ctx.outingLabelRepository.persistedEvents[0]).toEqual(first);
        expect(ctx.eventPublisher.published).toEqual(
            ctx.outingLabelRepository.persistedEvents,
        );
    });

    it('is idempotent: a couple that has labels gets them back, nothing created', async () => {
        await createStarter(AS_A);
        const published = ctx.eventPublisher.published.length;
        await expect(createStarter()).resolves.toHaveLength(5);
        expect(ctx.outingLabelRepository.storedSnapshots).toHaveLength(5);
        expect(ctx.eventPublisher.published).toHaveLength(published);
    });

    it('lets the store refuse a second Restaurant written at the same time', async () => {
        const [restaurant] = OutingLabel.createStarterSet(
            COUPLE_ID,
            PARTNER_B,
            NOW,
        );
        ctx.outingLabelRepository.seed(restaurant as OutingLabel);
        const late = OutingLabel.createStarterSet(COUPLE_ID, PARTNER_B, NOW);
        await expect(
            ctx.outingLabelRepository.saveAll(late),
        ).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_LABEL_VERSION_CONFLICT,
        });
    });
});
