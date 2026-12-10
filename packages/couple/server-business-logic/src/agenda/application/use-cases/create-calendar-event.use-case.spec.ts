import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import {
    CalendarEventAudienceEnum,
    type CalendarEventVisibility,
    CalendarEventVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { CalendarEventCreatedEvent } from '../../domain/events/calendar-event-created.event';
import { CalendarEventId } from '../../domain/value-objects/calendar-event-id.vo';
import { AgendaTestContext } from '../../__tests__/fixtures/agenda-test.context';
import {
    AS_A,
    AS_STRANGER,
    COUPLE_ID,
    FIRST_ID,
    NOW,
    PARTNER_A,
    WEEKEND,
} from '../../__tests__/fixtures/agenda-test.data';

const SHARED = CalendarEventVisibilityEnum.SHARED;
const PRIVATE = CalendarEventVisibilityEnum.PRIVATE;
const { OWNER, PARTNER, BOTH } = CalendarEventAudienceEnum;

describe('Feature: create a calendar event', () => {
    let ctx: AgendaTestContext;

    beforeEach(() => {
        ctx = new AgendaTestContext();
    });
    afterEach(() => CalendarEventId.resetForTests());

    const create = (
        visibility: CalendarEventVisibility = SHARED,
        details = WEEKEND,
    ) =>
        ctx
            .createCalendarEventUseCase()
            .execute(AS_A, { ...details, visibility });

    describe('Scenario: R1, R3, a partner creates a shared event', () => {
        it('returns the event, owned by its author', async () => {
            await expect(
                create(SHARED, { ...WEEKEND, title: ' Week-end à Lyon ' }),
            ).resolves.toEqual({
                calendarEventId: FIRST_ID,
                ownerId: PARTNER_A,
                isOwner: true,
                title: 'Week-end à Lyon',
                description: 'Train de 8 h 12',
                startsOn: '2026-12-12',
                endsOn: '2026-12-13',
                startsAt: null,
                endsAt: null,
                visibility: SHARED,
                audience: BOTH,
                labelId: null,
                updatedAt: NOW,
            });
        });

        it('stores the event in its couple, at version 1', async () => {
            await create();
            expect(ctx.calendarEventRepository.storedSnapshots).toEqual([
                {
                    id: FIRST_ID,
                    coupleId: COUPLE_ID,
                    ownerId: PARTNER_A,
                    ...WEEKEND,
                    visibility: SHARED,
                    version: 1,
                    metadata: {
                        createdAt: NOW.toISOString(),
                        updatedAt: NOW.toISOString(),
                        deletedAt: null,
                    },
                },
            ]);
        });

        it('persists then publishes one created event, with the title and the day but never the description', async () => {
            await create();
            const expected = {
                eventId: '00000000-0000-7000-8000-000000000002',
                eventName: CalendarEventCreatedEvent.EVENT_NAME,
                aggregateId: FIRST_ID,
                context: AS_A,
                data: {
                    ownerId: PARTNER_A,
                    visibility: SHARED,
                    title: 'Week-end à Lyon',
                    day: '2026-12-12',
                },
                occurredAt: NOW,
            };
            expect(ctx.calendarEventRepository.persistedEvents).toEqual([
                expected,
            ]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
            expect(JSON.stringify(ctx.eventPublisher.published)).not.toContain(
                'Train',
            );
        });
    });

    describe('Scenario: R3, R11, the author keeps the event "rien que pour moi"', () => {
        it('creates it private, for its author, and says so in its event', async () => {
            const view = await create(PRIVATE, { ...WEEKEND, audience: OWNER });
            expect(view).toMatchObject({
                visibility: PRIVATE,
                audience: OWNER,
            });
            expect(ctx.eventPublisher.published[0]?.data).toEqual({
                ownerId: PARTNER_A,
                visibility: PRIVATE,
                title: 'Week-end à Lyon',
                day: '2026-12-12',
            });
        });
    });

    describe('Scenario: R11, who the event is for', () => {
        it.each([[OWNER], [PARTNER], [BOTH]])(
            'creates a shared event for %s',
            async (audience) => {
                const view = await create(SHARED, { ...WEEKEND, audience });
                expect(view.audience).toBe(audience);
            },
        );

        it.each([[PARTNER], [BOTH]])(
            'refuses a private event for %s and stores nothing',
            async (audience) => {
                await expect(
                    create(PRIVATE, { ...WEEKEND, audience }),
                ).rejects.toMatchObject({
                    code: AgendaExceptionCodeEnum.CALENDAR_EVENT_AUDIENCE_INVALID,
                });
                expect(ctx.calendarEventRepository.storedSnapshots).toEqual([]);
                expect(ctx.eventPublisher.published).toEqual([]);
            },
        );
    });

    describe('Scenario: R13, a label on the event', () => {
        it('creates the event with a label of the couple', async () => {
            const label = ctx.givenLabelOf(AS_A);
            const labelId = label.id.getValue();
            const view = await create(SHARED, { ...WEEKEND, labelId });
            expect(view.labelId).toBe(labelId);
            expect(
                ctx.calendarEventRepository.storedSnapshots[0],
            ).toMatchObject({ labelId });
        });

        const refusesWith = async (labelId: string) => {
            await expect(
                create(SHARED, { ...WEEKEND, labelId }),
            ).rejects.toMatchObject({
                code: AgendaExceptionCodeEnum.CALENDAR_LABEL_NOT_FOUND,
            });
            expect(ctx.calendarEventRepository.storedSnapshots).toEqual([]);
        };

        it('refuses a label of another couple and stores nothing', async () => {
            await refusesWith(ctx.givenLabelOf(AS_STRANGER).id.getValue());
        });

        it('refuses a deleted label and stores nothing', async () => {
            const calendarLabelId = ctx.givenLabelOf(AS_A).id.getValue();
            await ctx
                .deleteCalendarLabelUseCase()
                .execute(AS_A, { calendarLabelId });
            await refusesWith(calendarLabelId);
        });
    });

    describe('Scenario: R6, the description', () => {
        it.each([
            ['no description', null],
            ['a blank description', '  \n '],
        ])('stores %s as none', async (_label, description) => {
            const view = await create(SHARED, { ...WEEKEND, description });
            expect(view.description).toBeNull();
        });

        it('keeps the lines of the text, without the surrounding spaces', async () => {
            const description = ' Train de 8 h 12\nHôtel près de la gare ';
            const view = await create(SHARED, { ...WEEKEND, description });
            expect(view.description).toBe(description.trim());
        });
    });

    describe('Scenario: a detail breaks a rule', () => {
        it.each([
            ['R2, an empty title', { title: '  ' }, 'TITLE'],
            ['R2, a title too long', { title: 'a'.repeat(121) }, 'TITLE'],
            [
                'R6, a description too long',
                { description: 'a'.repeat(2001) },
                'DESCRIPTION',
            ],
            [
                'R5, a last day before the first',
                { endsOn: '2026-12-11' },
                'MOMENT',
            ],
        ] as const)(
            'refuses %s and stores nothing',
            async (_label, change, field) => {
                await expect(
                    create(SHARED, { ...WEEKEND, ...change }),
                ).rejects.toMatchObject({
                    code: AgendaExceptionCodeEnum[
                        `CALENDAR_EVENT_${field}_INVALID`
                    ],
                });
                expect(ctx.calendarEventRepository.storedSnapshots).toEqual([]);
                expect(ctx.eventPublisher.published).toEqual([]);
            },
        );
    });

    describe('Scenario: the in-process publication fails', () => {
        it('keeps the event and its domain event, and logs one warning', async () => {
            ctx.eventPublisher.failWith(new Error('bus down'));
            await create();
            expect(ctx.calendarEventRepository.storedSnapshots).toHaveLength(1);
            expect(ctx.calendarEventRepository.persistedEvents).toHaveLength(1);
            expect(ctx.logger.entries.map(({ level }) => level)).toEqual([
                'warn',
            ]);
        });
    });
});
