import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CalendarTaskUncheckedEvent } from '../../domain/events/calendar-task-unchecked.event';
import type { CalendarTask } from '../../domain/models/calendar-task.aggregate';
import { CalendarTaskId } from '../../domain/value-objects/calendar-task-id.vo';
import { AgendaTestContext } from '../../__tests__/fixtures/agenda-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    morningOf,
} from '../../__tests__/fixtures/agenda-test.data';

const MONDAY = '2026-12-07';
const TUESDAY = '2026-12-08';

describe('Feature: uncheck a task (R17)', () => {
    let ctx: AgendaTestContext;
    let calendarTask: CalendarTask;

    beforeEach(async () => {
        ctx = new AgendaTestContext();
        calendarTask = ctx.givenTaskOf(AS_A);
        ctx.dateTimeProvider.setNow(morningOf(TUESDAY));
        await ctx.checkCalendarTaskUseCase().execute(AS_A, {
            calendarTaskId: calendarTask.id.getValue(),
            scheduledOn: MONDAY,
            doneOn: TUESDAY,
        });
    });
    afterEach(() => CalendarTaskId.resetForTests());

    const uncheck = (
        scheduledOn: string,
        context: ExecutionContext = AS_B,
        task: CalendarTask = calendarTask,
    ) =>
        ctx.uncheckCalendarTaskUseCase().execute(context, {
            calendarTaskId: task.id.getValue(),
            scheduledOn,
        });
    const stored = () => ctx.calendarTaskRepository.storedSnapshots[0];

    describe('Scenario: the other partner unchecks a catch-up', () => {
        it('removes the completion of today, the series still restarted today', async () => {
            await uncheck(TUESDAY);
            expect(stored()).toMatchObject({
                anchorOn: TUESDAY,
                completions: [],
                version: 3,
            });
        });

        it('records one unchecked event', async () => {
            await uncheck(TUESDAY);
            expect(ctx.eventPublisher.published.at(-1)).toEqual({
                eventId: '00000000-0000-7000-8000-000000000004',
                eventName: CalendarTaskUncheckedEvent.EVENT_NAME,
                aggregateId: calendarTask.id.getValue(),
                context: AS_B,
                data: {
                    visibility: 'SHARED',
                    title: 'Médicament du chat',
                    day: '2026-12-08',
                },
                occurredAt: morningOf(TUESDAY),
            });
        });
    });

    describe('Scenario: an occurrence that is not checked', () => {
        it('changes nothing and records no event, the caught-up day included', async () => {
            await uncheck(MONDAY);
            expect(stored()?.completions).toHaveLength(1);
            expect(ctx.calendarTaskRepository.persistedEvents).toHaveLength(1);
        });
    });

    describe('Scenario: R20, a task the partner cannot see', () => {
        it.each([
            ['the private task of the other', AS_B],
            ['a task of another couple', AS_STRANGER],
        ])('answers not found for %s', async (_label, context) => {
            const secret = ctx.givenPrivateTaskOf(AS_A);
            await expect(
                uncheck(MONDAY, context, secret),
            ).rejects.toMatchObject({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_FOUND,
            });
        });
    });
});
