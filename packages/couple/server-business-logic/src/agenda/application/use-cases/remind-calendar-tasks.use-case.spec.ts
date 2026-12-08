import {
    CalendarEventAudienceEnum,
    CalendarEventVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    CALENDAR_TASK_REMINDER_USER_ID,
    CalendarTaskReminderDueEvent,
} from '../../domain/events/calendar-task-reminder-due.event';
import type { CalendarTask } from '../../domain/models/calendar-task.aggregate';
import { CalendarTaskId } from '../../domain/value-objects/calendar-task-id.vo';
import { AgendaTestContext } from '../../__tests__/fixtures/agenda-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    FIRST_ID,
    MEDICINE,
    NOW,
    OTHER_COUPLE_ID,
    PARTNER_A,
    STRANGER,
} from '../../__tests__/fixtures/agenda-test.data';

const MONDAY = '2026-12-07';
const TUESDAY = '2026-12-08';
const THURSDAY = '2026-12-10';
// December in Paris is UTC+1; MEDICINE is reminded at 08:00 Paris.
const atParis = (day: string, time: string): Date =>
    new Date(`${day}T${time}:00.000+01:00`);
const REMINDER_EVENT_ID = '00000000-0000-7000-8000-000000000003';

describe('Feature: remind a task at its hour (R21)', () => {
    let ctx: AgendaTestContext;

    beforeEach(() => {
        ctx = new AgendaTestContext();
    });
    afterEach(() => CalendarTaskId.resetForTests());

    const remindAt = (day: string, time: string) => {
        ctx.dateTimeProvider.setNow(atParis(day, time));
        return ctx.remindCalendarTasksUseCase().execute();
    };
    const stored = (task: CalendarTask) =>
        ctx.calendarTaskRepository.storedSnapshots.find(
            ({ id }) => id === task.id.getValue(),
        );
    const reminders = () =>
        ctx.calendarTaskRepository.persistedEvents.filter(
            ({ eventName }) =>
                eventName === CalendarTaskReminderDueEvent.EVENT_NAME,
        );

    describe('Scenario: the task falls today and is not checked', () => {
        it('marks it reminded today, a version later, without changing its last modification', async () => {
            const task = ctx.givenTaskOf(AS_A);
            await remindAt(MONDAY, '09:00');
            expect(stored(task)).toMatchObject({
                lastRemindedOn: MONDAY,
                version: 2,
                metadata: { updatedAt: NOW.toISOString() },
            });
        });

        it('persists then publishes one event for whoever does it, with the title (decision 0075)', async () => {
            ctx.givenTaskOf(AS_A);
            await remindAt(MONDAY, '09:00');
            const expected = {
                eventId: REMINDER_EVENT_ID,
                eventName: CalendarTaskReminderDueEvent.EVENT_NAME,
                aggregateId: FIRST_ID,
                context: {
                    coupleId: COUPLE_ID,
                    userId: CALENDAR_TASK_REMINDER_USER_ID,
                },
                data: {
                    ownerId: PARTNER_A,
                    audience: CalendarEventAudienceEnum.BOTH,
                    visibility: CalendarEventVisibilityEnum.SHARED,
                    title: MEDICINE.title,
                },
                occurredAt: atParis(MONDAY, '09:00'),
            };
            expect(ctx.calendarTaskRepository.persistedEvents).toEqual([
                expected,
            ]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });

        it('reminds exactly at its hour, never a minute before', async () => {
            const task = ctx.givenTaskOf(AS_A);
            await remindAt(MONDAY, '07:59');
            expect(stored(task)?.lastRemindedOn).toBeNull();
            await remindAt(MONDAY, '08:00');
            expect(stored(task)?.lastRemindedOn).toBe(MONDAY);
        });

        it('still reminds later the same day, as after a restart of the API', async () => {
            const task = ctx.givenTaskOf(AS_A);
            await remindAt(MONDAY, '21:30');
            expect(stored(task)?.lastRemindedOn).toBe(MONDAY);
        });

        it('marks a private task for its author only', async () => {
            ctx.givenPrivateTaskOf(AS_A);
            await remindAt(MONDAY, '09:00');
            expect(reminders().map(({ data }) => data)).toEqual([
                {
                    ownerId: PARTNER_A,
                    audience: CalendarEventAudienceEnum.OWNER,
                    visibility: CalendarEventVisibilityEnum.PRIVATE,
                    title: 'Crème',
                },
            ]);
        });

        it('reminds the tasks of every couple in one run', async () => {
            ctx.givenTaskOf(AS_A);
            ctx.givenTaskOf(AS_STRANGER, { title: 'Arroser' });
            await remindAt(MONDAY, '09:00');
            expect(
                reminders().map(({ context, data }) => [
                    context.coupleId,
                    data,
                ]),
            ).toEqual([
                [COUPLE_ID, expect.objectContaining({ ownerId: PARTNER_A })],
                [
                    OTHER_COUPLE_ID,
                    expect.objectContaining({
                        ownerId: STRANGER,
                        title: 'Arroser',
                    }),
                ],
            ]);
        });
    });

    describe('Scenario: once a day', () => {
        it('reminds nothing more on a second run the same day', async () => {
            const task = ctx.givenTaskOf(AS_A);
            await remindAt(MONDAY, '09:00');
            await remindAt(MONDAY, '09:01');
            expect(reminders()).toHaveLength(1);
            expect(stored(task)?.version).toBe(2);
            expect(ctx.eventPublisher.published).toHaveLength(1);
        });

        it('reminds again on the next day the task falls', async () => {
            const task = ctx.givenTaskOf(AS_A);
            await remindAt(MONDAY, '09:00');
            await remindAt(THURSDAY, '08:00');
            expect(reminders().map(({ occurredAt }) => occurredAt)).toEqual([
                atParis(MONDAY, '09:00'),
                atParis(THURSDAY, '08:00'),
            ]);
            expect(stored(task)).toMatchObject({
                lastRemindedOn: THURSDAY,
                version: 3,
            });
        });
    });

    describe('Scenario: nothing to remind', () => {
        it('reminds nobody for an occurrence already checked', async () => {
            const task = ctx.givenTaskOf(AS_A);
            ctx.dateTimeProvider.setNow(atParis(MONDAY, '07:30'));
            await ctx.checkCalendarTaskUseCase().execute(AS_B, {
                calendarTaskId: task.id.getValue(),
                scheduledOn: MONDAY,
                doneOn: MONDAY,
            });
            await remindAt(MONDAY, '09:00');
            expect(reminders()).toEqual([]);
            expect(stored(task)?.lastRemindedOn).toBeNull();
        });

        it('reminds nobody the day of a catch-up « aujourd’hui », today done by it (R18)', async () => {
            const task = ctx.givenTaskOf(AS_A);
            ctx.dateTimeProvider.setNow(atParis(TUESDAY, '07:30'));
            await ctx.checkCalendarTaskUseCase().execute(AS_B, {
                calendarTaskId: task.id.getValue(),
                scheduledOn: MONDAY,
                doneOn: TUESDAY,
            });
            await remindAt(TUESDAY, '09:00');
            expect(reminders()).toEqual([]);
            expect(stored(task)?.lastRemindedOn).toBeNull();
        });

        it.each([
            ['a day the task does not fall', TUESDAY, {}],
            ['a past occurrence, the day after', TUESDAY, {}],
            ['a series already over', THURSDAY, { endsOn: MONDAY }],
            ['a task without reminder', MONDAY, { reminderAt: null }],
        ])('reminds nobody on %s', async (_label, day, details) => {
            const task = ctx.givenTaskOf(AS_A, details);
            await remindAt(day, '09:00');
            expect(reminders()).toEqual([]);
            expect(ctx.eventPublisher.published).toEqual([]);
            expect(stored(task)).toMatchObject({
                lastRemindedOn: null,
                version: 1,
            });
        });

        it('reminds nobody for a deleted task', async () => {
            const task = ctx.givenTaskOf(AS_A);
            await ctx
                .deleteCalendarTaskUseCase()
                .execute(AS_A, { calendarTaskId: task.id.getValue() });
            await remindAt(MONDAY, '09:00');
            expect(reminders()).toEqual([]);
        });
    });
});
