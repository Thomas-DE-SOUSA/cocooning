import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CalendarTaskCheckedEvent } from '../../domain/events/calendar-task-checked.event';
import type { CalendarTask } from '../../domain/models/calendar-task.aggregate';
import type { CalendarTaskSnapshot } from '../../domain/models/calendar-task.aggregate.type';
import { isOccurrence } from '../../domain/services/calendar-task-occurrences';
import { addDays } from '@cocooning/shared-kernel/utils';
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

const MONDAY = '2026-12-07';
const TUESDAY = '2026-12-08';
const WEDNESDAY = '2026-12-09';
const THURSDAY = '2026-12-10';

// The next three days the stored task falls after a day.
const nextThreeAfter = (
    snapshot: CalendarTaskSnapshot | undefined,
    day: string,
): ReadonlyArray<string> =>
    Array.from({ length: 30 }, (_unused, index) => addDays(day, index + 1))
        .filter((candidate) =>
            isOccurrence(
                {
                    intervalDays: snapshot?.intervalDays ?? 0,
                    anchorOn: snapshot?.anchorOn ?? '',
                    endsOn: snapshot?.endsOn ?? null,
                },
                candidate,
            ),
        )
        .slice(0, 3);

describe('Feature: check a task (R17, R18)', () => {
    let ctx: AgendaTestContext;
    let calendarTask: CalendarTask;

    beforeEach(() => {
        ctx = new AgendaTestContext();
        calendarTask = ctx.givenTaskOf(AS_A);
    });
    afterEach(() => CalendarTaskId.resetForTests());

    const checkOn = (
        today: string,
        scheduledOn: string,
        doneOn: string,
        context: ExecutionContext = AS_B,
        task: CalendarTask = calendarTask,
    ) => {
        ctx.dateTimeProvider.setNow(morningOf(today));
        return ctx.checkCalendarTaskUseCase().execute(context, {
            calendarTaskId: task.id.getValue(),
            scheduledOn,
            doneOn,
        });
    };
    const stored = () => ctx.calendarTaskRepository.storedSnapshots[0];

    describe('Scenario: R18, every 3 days from Monday 7, the example of the rules', () => {
        it.each([
            [
                'checked on Monday 7',
                MONDAY,
                MONDAY,
                ['2026-12-10', '2026-12-13', '2026-12-16'],
            ],
            [
                '« le jour prévu » on Tuesday 8',
                TUESDAY,
                MONDAY,
                ['2026-12-10', '2026-12-13', '2026-12-16'],
            ],
            [
                "« aujourd'hui » on Tuesday 8",
                TUESDAY,
                TUESDAY,
                ['2026-12-11', '2026-12-14', '2026-12-17'],
            ],
            [
                "« aujourd'hui » on Wednesday 9",
                WEDNESDAY,
                WEDNESDAY,
                ['2026-12-12', '2026-12-15', '2026-12-18'],
            ],
        ])('%s gives the next ones', async (_label, today, doneOn, next) => {
            await checkOn(today, MONDAY, doneOn);
            expect(nextThreeAfter(stored(), today)).toEqual(next);
        });
    });

    describe('Scenario: R18, a real catch-up on Tuesday 8', () => {
        it('returns the task restarted today, today done, with who checked it and when', async () => {
            await expect(checkOn(TUESDAY, MONDAY, TUESDAY)).resolves.toEqual({
                calendarTaskId: calendarTask.id.getValue(),
                ownerId: PARTNER_A,
                isOwner: false,
                ...MEDICINE,
                anchorOn: TUESDAY,
                visibility: 'SHARED',
                completions: [
                    {
                        scheduledOn: TUESDAY,
                        doneOn: TUESDAY,
                        doneBy: PARTNER_B,
                        recordedAt: morningOf(TUESDAY),
                    },
                ],
                updatedAt: morningOf(TUESDAY),
            });
        });

        it('stores the completion at the next version and records one checked event, with the day it was done (decision 0081)', async () => {
            await checkOn(TUESDAY, MONDAY, TUESDAY);
            expect(stored()).toMatchObject({
                anchorOn: TUESDAY,
                completions: [
                    {
                        scheduledOn: TUESDAY,
                        doneOn: TUESDAY,
                        doneBy: PARTNER_B,
                        recordedAt: morningOf(TUESDAY).toISOString(),
                    },
                ],
                version: 2,
            });
            const expected = {
                eventId: '00000000-0000-7000-8000-000000000003',
                eventName: CalendarTaskCheckedEvent.EVENT_NAME,
                aggregateId: calendarTask.id.getValue(),
                context: AS_B,
                data: {
                    visibility: 'SHARED',
                    title: 'Médicament du chat',
                    day: '2026-12-08',
                },
                occurredAt: morningOf(TUESDAY),
            };
            expect(ctx.calendarTaskRepository.persistedEvents).toEqual([
                expected,
            ]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });

        it('reads today in Paris: 0:30 on Tuesday is already Tuesday', async () => {
            ctx.dateTimeProvider.setNow(new Date('2026-12-07T23:30:00.000Z'));
            const view = await ctx.checkCalendarTaskUseCase().execute(AS_B, {
                calendarTaskId: calendarTask.id.getValue(),
                scheduledOn: MONDAY,
                doneOn: TUESDAY,
            });
            expect(view.anchorOn).toBe(TUESDAY);
        });

        it('keeps the completions by day', async () => {
            await checkOn(TUESDAY, MONDAY, MONDAY);
            await checkOn(THURSDAY, THURSDAY, THURSDAY);
            await checkOn('2026-12-19', '2026-12-19', '2026-12-19');
            expect(
                stored()?.completions.map(({ scheduledOn }) => scheduledOn),
            ).toEqual([MONDAY, THURSDAY, '2026-12-19']);
        });
    });

    describe('Scenario: R17, an occurrence already checked', () => {
        it('stays as first checked, with no new event', async () => {
            await checkOn(TUESDAY, MONDAY, MONDAY, AS_A);
            await checkOn(TUESDAY, MONDAY, MONDAY);
            expect(stored()).toMatchObject({
                anchorOn: MONDAY,
                completions: [{ doneOn: MONDAY, doneBy: PARTNER_A }],
            });
            expect(ctx.calendarTaskRepository.persistedEvents).toHaveLength(1);
        });

        it('keeps today done by a catch-up when today is checked again', async () => {
            await checkOn(TUESDAY, MONDAY, TUESDAY, AS_A);
            await checkOn(TUESDAY, TUESDAY, TUESDAY);
            expect(stored()).toMatchObject({
                anchorOn: TUESDAY,
                completions: [
                    {
                        scheduledOn: TUESDAY,
                        doneOn: TUESDAY,
                        doneBy: PARTNER_A,
                    },
                ],
            });
            expect(ctx.calendarTaskRepository.persistedEvents).toHaveLength(1);
        });

        it('refuses the late occurrence once caught up: it falls before the new start', async () => {
            await checkOn(TUESDAY, MONDAY, TUESDAY, AS_A);
            await expect(
                checkOn(TUESDAY, MONDAY, MONDAY),
            ).rejects.toMatchObject({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_OCCURRENCE_INVALID,
            });
        });
    });

    describe('Scenario: R18, a series already over', () => {
        it('records a catch-up without restarting the series', async () => {
            const lastTime = ctx.givenTaskOf(AS_A, { endsOn: MONDAY });
            await checkOn(TUESDAY, MONDAY, TUESDAY, AS_A, lastTime);
            expect(ctx.calendarTaskRepository.storedSnapshots[1]).toMatchObject(
                {
                    anchorOn: MONDAY,
                    completions: [{ scheduledOn: MONDAY, doneOn: TUESDAY }],
                },
            );
        });
    });

    describe('Scenario: R15, R18, an occurrence that cannot be checked', () => {
        it.each([
            [
                'a day the task does not fall',
                TUESDAY,
                TUESDAY,
                TUESDAY,
                AgendaExceptionCodeEnum.CALENDAR_TASK_OCCURRENCE_INVALID,
            ],
            [
                'a day before its first day',
                TUESDAY,
                '2026-12-04',
                TUESDAY,
                AgendaExceptionCodeEnum.CALENDAR_TASK_OCCURRENCE_INVALID,
            ],
            [
                'an occurrence to come',
                TUESDAY,
                THURSDAY,
                TUESDAY,
                AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_DUE,
            ],
            [
                'a late occurrence once the next one has come',
                THURSDAY,
                MONDAY,
                THURSDAY,
                AgendaExceptionCodeEnum.CALENDAR_TASK_OCCURRENCE_PASSED,
            ],
            [
                'a late occurrence done another day',
                WEDNESDAY,
                MONDAY,
                TUESDAY,
                AgendaExceptionCodeEnum.CALENDAR_TASK_DONE_DAY_INVALID,
            ],
            [
                "today's occurrence done yesterday",
                THURSDAY,
                THURSDAY,
                WEDNESDAY,
                AgendaExceptionCodeEnum.CALENDAR_TASK_DONE_DAY_INVALID,
            ],
        ])(
            'refuses %s, and changes nothing',
            async (_label, today, scheduledOn, doneOn, code) => {
                await expect(
                    checkOn(today, scheduledOn, doneOn),
                ).rejects.toMatchObject({ code });
                expect(stored()).toMatchObject({ completions: [], version: 1 });
                expect(ctx.eventPublisher.published).toEqual([]);
            },
        );
    });

    describe('Scenario: R20, a task the partner cannot see', () => {
        it.each([
            ['the private task of the other', AS_B],
            ['a task of another couple', AS_STRANGER],
        ])('answers not found for %s', async (_label, context) => {
            const secret = ctx.givenPrivateTaskOf(AS_A);
            await expect(
                checkOn(MONDAY, MONDAY, MONDAY, context, secret),
            ).rejects.toMatchObject({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_FOUND,
            });
        });
    });

    describe('Scenario: both partners check at the same time', () => {
        it('refuses the second write on the version', async () => {
            ctx.calendarTaskRepository.simulateConcurrentSave(calendarTask);
            await expect(checkOn(MONDAY, MONDAY, MONDAY)).rejects.toMatchObject(
                {
                    code: AgendaExceptionCodeEnum.CALENDAR_TASK_VERSION_CONFLICT,
                },
            );
        });
    });
});
