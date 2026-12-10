import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import {
    type CalendarEventVisibility,
    CalendarEventAudienceEnum,
    CalendarEventVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { CalendarTaskDetailsInput } from '../../domain/value-objects/calendar-task-details';
import { CalendarTaskEditedEvent } from '../../domain/events/calendar-task-edited.event';
import type { CalendarTask } from '../../domain/models/calendar-task.aggregate';
import { CalendarTaskId } from '../../domain/value-objects/calendar-task-id.vo';
import { AgendaTestContext } from '../../__tests__/fixtures/agenda-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    MEDICINE,
    morningOf,
    PARTNER_A,
    PARTNER_B,
} from '../../__tests__/fixtures/agenda-test.data';

const SHARED = CalendarEventVisibilityEnum.SHARED;
const PRIVATE = CalendarEventVisibilityEnum.PRIVATE;
const EDITED_AT = morningOf('2026-12-08');
const EVERY_OTHER_DAY: CalendarTaskDetailsInput = {
    ...MEDICINE,
    title: 'Soin de la patte',
    audience: CalendarEventAudienceEnum.PARTNER,
    intervalDays: 2,
    anchorOn: '2026-12-09',
    endsOn: '2026-12-31',
    reminderAt: null,
};

describe('Feature: edit a task (R19)', () => {
    let ctx: AgendaTestContext;

    beforeEach(() => {
        ctx = new AgendaTestContext();
    });
    afterEach(() => CalendarTaskId.resetForTests());

    const edit = (
        context: ExecutionContext,
        calendarTask: CalendarTask,
        details = EVERY_OTHER_DAY,
        visibility: CalendarEventVisibility = SHARED,
    ) => {
        ctx.dateTimeProvider.setNow(EDITED_AT);
        return ctx.editCalendarTaskUseCase().execute(context, {
            calendarTaskId: calendarTask.id.getValue(),
            ...details,
            visibility,
        });
    };

    describe('Scenario: R19, the other partner edits a shared task that was checked', () => {
        let calendarTask: CalendarTask;

        beforeEach(async () => {
            calendarTask = ctx.givenTaskOf(AS_A);
            ctx.dateTimeProvider.setNow(morningOf('2026-12-07'));
            await ctx.checkCalendarTaskUseCase().execute(AS_A, {
                calendarTaskId: calendarTask.id.getValue(),
                scheduledOn: '2026-12-07',
                doneOn: '2026-12-07',
            });
        });

        it('returns the new values, the completion kept', async () => {
            await expect(edit(AS_B, calendarTask)).resolves.toEqual({
                calendarTaskId: calendarTask.id.getValue(),
                ownerId: PARTNER_A,
                isOwner: false,
                ...EVERY_OTHER_DAY,
                visibility: SHARED,
                completions: [
                    {
                        scheduledOn: '2026-12-07',
                        doneOn: '2026-12-07',
                        doneBy: PARTNER_A,
                        recordedAt: morningOf('2026-12-07'),
                    },
                ],
                updatedAt: EDITED_AT,
            });
        });

        it('stores them at the next version and records one edited event', async () => {
            await edit(AS_B, calendarTask);
            expect(ctx.calendarTaskRepository.storedSnapshots[0]).toMatchObject(
                {
                    ...EVERY_OTHER_DAY,
                    version: 3,
                },
            );
            expect(ctx.eventPublisher.published.at(-1)).toEqual({
                eventId: '00000000-0000-7000-8000-000000000004',
                eventName: CalendarTaskEditedEvent.EVENT_NAME,
                aggregateId: calendarTask.id.getValue(),
                context: AS_B,
                data: {
                    visibility: 'SHARED',
                    title: 'Soin de la patte',
                    day: '2026-12-09',
                },
                occurredAt: EDITED_AT,
            });
        });
    });

    describe('Scenario: R20, the visibility of a task', () => {
        it('lets the author keep their task for them alone', async () => {
            const calendarTask = ctx.givenTaskOf(AS_A);
            const view = await edit(
                AS_A,
                calendarTask,
                {
                    ...EVERY_OTHER_DAY,
                    audience: CalendarEventAudienceEnum.OWNER,
                },
                PRIVATE,
            );
            expect(view).toMatchObject({ visibility: PRIVATE, isOwner: true });
        });

        it('refuses a private task done by someone else', async () => {
            const calendarTask = ctx.givenTaskOf(AS_A);
            await expect(
                edit(AS_A, calendarTask, EVERY_OTHER_DAY, PRIVATE),
            ).rejects.toMatchObject({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_AUDIENCE_INVALID,
            });
        });

        it('refuses the other partner hiding the task from its author, and changes nothing', async () => {
            const calendarTask = ctx.givenTaskOf(AS_A, {
                audience: CalendarEventAudienceEnum.OWNER,
            });
            await expect(
                edit(
                    AS_B,
                    calendarTask,
                    {
                        ...EVERY_OTHER_DAY,
                        audience: CalendarEventAudienceEnum.OWNER,
                    },
                    PRIVATE,
                ),
            ).rejects.toMatchObject({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_RESERVED_TO_OWNER,
            });
            expect(ctx.calendarTaskRepository.storedSnapshots[0]).toMatchObject(
                {
                    visibility: SHARED,
                    version: 1,
                },
            );
            expect(ctx.eventPublisher.published).toEqual([]);
        });

        it('lets the author share their private task', async () => {
            const calendarTask = ctx.givenPrivateTaskOf(AS_A);
            const view = await edit(AS_A, calendarTask);
            expect(view.visibility).toBe(SHARED);
            expect(
                (await ctx.listCalendarTasksUseCase().execute(AS_B)).map(
                    ({ ownerId }) => ownerId,
                ),
            ).toEqual([PARTNER_A]);
        });
    });

    describe('Scenario: R20, a task the partner cannot see', () => {
        it.each([
            ['the private task of the other', AS_B],
            ['a task of another couple', AS_STRANGER],
        ])('answers not found for %s', async (_label, context) => {
            const calendarTask = ctx.givenPrivateTaskOf(AS_A);
            await expect(edit(context, calendarTask)).rejects.toMatchObject({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_FOUND,
            });
            expect(ctx.calendarTaskRepository.storedSnapshots[0]).toMatchObject(
                { title: 'Crème', version: 1 },
            );
        });
    });

    describe('Scenario: an invalid form', () => {
        it('refuses an interval of 0 days, and changes nothing', async () => {
            const calendarTask = ctx.givenTaskOf(AS_B);
            await expect(
                edit(AS_B, calendarTask, {
                    ...EVERY_OTHER_DAY,
                    intervalDays: 0,
                }),
            ).rejects.toMatchObject({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_INTERVAL_INVALID,
            });
            expect(ctx.calendarTaskRepository.persistedEvents).toEqual([]);
            expect(ctx.calendarTaskRepository.storedSnapshots[0]?.ownerId).toBe(
                PARTNER_B,
            );
        });
    });

    describe('Scenario: both partners edit at the same time', () => {
        it('refuses the second write on the version', async () => {
            const calendarTask = ctx.givenTaskOf(AS_A);
            ctx.calendarTaskRepository.simulateConcurrentSave(calendarTask);
            await expect(edit(AS_B, calendarTask)).rejects.toMatchObject({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_VERSION_CONFLICT,
            });
        });
    });
});
