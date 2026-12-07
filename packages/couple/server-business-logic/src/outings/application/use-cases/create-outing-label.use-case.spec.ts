import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { OUTING_LABEL_MAX_COUNT } from '@cocooning/couple-shared-kernel/limits';
import { OutingLabelCreatedEvent } from '../../domain/events/outing-label-created.event';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_STRANGER,
    COUPLE_ID,
    NOW,
    PARTNER_A,
    idOf,
} from '../../__tests__/fixtures/outings-test.data';

const PLUM = LabelColorEnum.PLUM;

describe('Feature: create a date label (R7)', () => {
    let ctx: OutingsTestContext;

    beforeEach(() => {
        ctx = new OutingsTestContext();
    });
    afterEach(() => OutingId.resetForTests());

    const create = (name = ' Concert ', context = AS_A) =>
        ctx.createOutingLabelUseCase().execute(context, { name, color: PLUM });

    const givenLabels = (count: number, context = AS_A) =>
        Array.from({ length: count }, (_, index) =>
            ctx.givenLabelOf(context, `Étiquette ${index}`),
        );

    describe('Scenario: a partner adds a label to the couple', () => {
        it('returns the label of the couple’s own kind, its name trimmed', async () => {
            await expect(create()).resolves.toEqual({
                outingLabelId: idOf(1),
                name: 'Concert',
                color: PLUM,
                kind: 'CUSTOM',
                updatedAt: NOW,
            });
        });

        it('stores it at version 1 and persists then publishes one created event, without the name', async () => {
            await create();
            expect(ctx.outingLabelRepository.storedSnapshots).toEqual([
                {
                    id: idOf(1),
                    coupleId: COUPLE_ID,
                    ownerId: PARTNER_A,
                    name: 'Concert',
                    color: PLUM,
                    kind: 'CUSTOM',
                    version: 1,
                    metadata: {
                        createdAt: NOW.toISOString(),
                        updatedAt: NOW.toISOString(),
                        deletedAt: null,
                    },
                },
            ]);
            const expected = {
                eventId: idOf(2),
                eventName: OutingLabelCreatedEvent.EVENT_NAME,
                aggregateId: idOf(1),
                context: AS_A,
                data: { ownerId: PARTNER_A, color: PLUM, kind: 'CUSTOM' },
                occurredAt: NOW,
            };
            expect(ctx.outingLabelRepository.persistedEvents).toEqual([
                expected,
            ]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
            expect(JSON.stringify(ctx.eventPublisher.published)).not.toContain(
                'Concert',
            );
        });
    });

    describe('Scenario: R7, the couple has OUTING_LABEL_MAX_COUNT labels', () => {
        it('accepts the last one allowed', async () => {
            givenLabels(OUTING_LABEL_MAX_COUNT - 1);
            await create();
            expect(ctx.outingLabelRepository.storedSnapshots).toHaveLength(
                OUTING_LABEL_MAX_COUNT,
            );
        });

        it('refuses one more and stores nothing', async () => {
            givenLabels(OUTING_LABEL_MAX_COUNT);
            await expect(create()).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_LABEL_LIMIT_REACHED,
                context: { max: OUTING_LABEL_MAX_COUNT },
            });
            expect(ctx.outingLabelRepository.storedSnapshots).toHaveLength(
                OUTING_LABEL_MAX_COUNT,
            );
            expect(ctx.eventPublisher.published).toEqual([]);
        });

        it('counts neither the labels of another couple', async () => {
            givenLabels(OUTING_LABEL_MAX_COUNT, AS_STRANGER);
            await expect(create()).resolves.toMatchObject({ name: 'Concert' });
        });
    });

    describe('Scenario: R7, a name that breaks the rule', () => {
        it.each([
            ['an empty name', '  '],
            ['a name too long', 'a'.repeat(31)],
        ])('refuses %s and stores nothing', async (_label, name) => {
            await expect(create(name)).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_LABEL_NAME_INVALID,
            });
            expect(ctx.outingLabelRepository.storedSnapshots).toEqual([]);
            expect(ctx.eventPublisher.published).toEqual([]);
        });
    });
});
