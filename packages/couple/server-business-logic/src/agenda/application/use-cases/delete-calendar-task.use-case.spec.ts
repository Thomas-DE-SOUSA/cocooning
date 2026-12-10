import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import { CalendarTaskDeletedEvent } from '../../domain/events/calendar-task-deleted.event';
import { CalendarTaskId } from '../../domain/value-objects/calendar-task-id.vo';
import { AgendaTestContext } from '../../__tests__/fixtures/agenda-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    MILLISECONDS_PER_HOUR,
    NOW,
} from '../../__tests__/fixtures/agenda-test.data';

const DELETED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: delete a task (R19)', () => {
    let ctx: AgendaTestContext;

    beforeEach(() => {
        ctx = new AgendaTestContext();
    });
    afterEach(() => CalendarTaskId.resetForTests());

    describe('Scenario: the other partner deletes a shared task', () => {
        it('deletes it softly, for both, with one deleted event', async () => {
            const calendarTask = ctx.givenTaskOf(AS_A);
            const calendarTaskId = calendarTask.id.getValue();
            ctx.advanceHours(1);
            await ctx
                .deleteCalendarTaskUseCase()
                .execute(AS_B, { calendarTaskId });
            expect(ctx.calendarTaskRepository.storedSnapshots[0]).toMatchObject(
                {
                    version: 2,
                    metadata: {
                        createdAt: NOW.toISOString(),
                        updatedAt: DELETED_AT.toISOString(),
                        deletedAt: DELETED_AT.toISOString(),
                    },
                },
            );
            const expected = {
                eventId: '00000000-0000-7000-8000-000000000003',
                eventName: CalendarTaskDeletedEvent.EVENT_NAME,
                aggregateId: calendarTaskId,
                context: AS_B,
                data: {
                    visibility: 'SHARED',
                    title: 'Médicament du chat',
                    day: '2026-12-07',
                },
                occurredAt: DELETED_AT,
            };
            expect(ctx.calendarTaskRepository.persistedEvents).toEqual([
                expected,
            ]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });
    });

    describe('Scenario: R20, a task the partner cannot see', () => {
        it.each([
            ['the private task of the other', AS_B],
            ['a task of another couple', AS_STRANGER],
        ])(
            'answers not found for %s, and keeps it',
            async (_label, context) => {
                const calendarTask = ctx.givenPrivateTaskOf(AS_A);
                await expect(
                    ctx.deleteCalendarTaskUseCase().execute(context, {
                        calendarTaskId: calendarTask.id.getValue(),
                    }),
                ).rejects.toMatchObject({
                    code: AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_FOUND,
                });
                expect(
                    ctx.calendarTaskRepository.storedSnapshots[0]?.metadata
                        .deletedAt,
                ).toBeNull();
            },
        );
    });
});
