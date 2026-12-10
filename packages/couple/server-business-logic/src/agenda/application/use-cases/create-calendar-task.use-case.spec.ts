import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import {
    CalendarEventAudienceEnum,
    CalendarEventVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { CalendarTaskCreatedEvent } from '../../domain/events/calendar-task-created.event';
import { CalendarTaskId } from '../../domain/value-objects/calendar-task-id.vo';
import { AgendaTestContext } from '../../__tests__/fixtures/agenda-test.context';
import {
    AS_A,
    COUPLE_ID,
    FIRST_ID,
    MEDICINE,
    NOW,
    PARTNER_A,
} from '../../__tests__/fixtures/agenda-test.data';

const SHARED = CalendarEventVisibilityEnum.SHARED;
const PRIVATE = CalendarEventVisibilityEnum.PRIVATE;

describe('Feature: create a task (R15)', () => {
    let ctx: AgendaTestContext;

    beforeEach(() => {
        ctx = new AgendaTestContext();
    });
    afterEach(() => CalendarTaskId.resetForTests());

    const create = (
        details: Partial<typeof MEDICINE> = {},
        visibility: typeof SHARED | typeof PRIVATE = SHARED,
    ) =>
        ctx
            .createCalendarTaskUseCase()
            .execute(AS_A, { ...MEDICINE, ...details, visibility });

    describe('Scenario: a partner creates a shared task for both', () => {
        it('returns the task, without completion', async () => {
            await expect(
                create({ title: ' Médicament du chat ' }),
            ).resolves.toEqual({
                calendarTaskId: FIRST_ID,
                ownerId: PARTNER_A,
                isOwner: true,
                ...MEDICINE,
                visibility: SHARED,
                completions: [],
                updatedAt: NOW,
            });
        });

        it('stores it at version 1, never reminded', async () => {
            await create();
            expect(ctx.calendarTaskRepository.storedSnapshots).toEqual([
                {
                    id: FIRST_ID,
                    coupleId: COUPLE_ID,
                    ownerId: PARTNER_A,
                    ...MEDICINE,
                    visibility: SHARED,
                    lastRemindedOn: null,
                    completions: [],
                    version: 1,
                    metadata: {
                        createdAt: NOW.toISOString(),
                        updatedAt: NOW.toISOString(),
                        deletedAt: null,
                    },
                },
            ]);
        });

        it('persists then publishes one created event, with its title and first day (decision 0081)', async () => {
            await create();
            const expected = {
                eventId: '00000000-0000-7000-8000-000000000002',
                eventName: CalendarTaskCreatedEvent.EVENT_NAME,
                aggregateId: FIRST_ID,
                context: AS_A,
                data: {
                    ownerId: PARTNER_A,
                    visibility: SHARED,
                    title: 'Médicament du chat',
                    day: '2026-12-07',
                },
                occurredAt: NOW,
            };
            expect(ctx.calendarTaskRepository.persistedEvents).toEqual([
                expected,
            ]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });
    });

    describe('Scenario: R20, a task kept "rien que pour moi"', () => {
        it('creates it for its author', async () => {
            const view = await create(
                {
                    audience: CalendarEventAudienceEnum.OWNER,
                    endsOn: '2027-01-31',
                    reminderAt: null,
                },
                PRIVATE,
            );
            expect(view).toMatchObject({
                visibility: PRIVATE,
                audience: CalendarEventAudienceEnum.OWNER,
                endsOn: '2027-01-31',
                reminderAt: null,
            });
        });

        it.each([
            [CalendarEventAudienceEnum.PARTNER],
            [CalendarEventAudienceEnum.BOTH],
        ])('refuses it done by %s, and stores nothing', async (audience) => {
            await expect(create({ audience }, PRIVATE)).rejects.toMatchObject({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_AUDIENCE_INVALID,
            });
            expect(ctx.calendarTaskRepository.storedSnapshots).toEqual([]);
            expect(ctx.eventPublisher.published).toEqual([]);
        });
    });

    describe('Scenario: R15, R21, a form a partner could not send', () => {
        it.each([
            [
                'an empty title',
                { title: ' ' },
                AgendaExceptionCodeEnum.CALENDAR_TASK_TITLE_INVALID,
            ],
            [
                'a title too long',
                { title: 'a'.repeat(121) },
                AgendaExceptionCodeEnum.CALENDAR_TASK_TITLE_INVALID,
            ],
            [
                'an interval of 0 days',
                { intervalDays: 0 },
                AgendaExceptionCodeEnum.CALENDAR_TASK_INTERVAL_INVALID,
            ],
            [
                'a last day before the first',
                { endsOn: '2026-12-06' },
                AgendaExceptionCodeEnum.CALENDAR_TASK_DAYS_INVALID,
            ],
            [
                'a reminder that is not an hour',
                { reminderAt: '8h' },
                AgendaExceptionCodeEnum.CALENDAR_TASK_REMINDER_INVALID,
            ],
        ])('refuses %s, and stores nothing', async (_label, details, code) => {
            await expect(create(details)).rejects.toMatchObject({ code });
            expect(ctx.calendarTaskRepository.storedSnapshots).toEqual([]);
        });
    });
});
