import {
    AgendaExceptionCodeEnum,
    CalendarTaskListResponseSchema,
} from '@cocooning/couple-contract/agenda';
import { readAgendaEvents } from '@cocooning/couple-e2e-shared/fixtures';
import {
    CalendarTaskCheckedEvent,
    CalendarTaskCreatedEvent,
    CalendarTaskUncheckedEvent,
} from '@cocooning/couple-server-business-logic/agenda';
import { AgendaTestApp } from './agenda-test-app';
import {
    COUPLE_ID,
    NOW,
    PARTNER_A,
    PARTNER_B,
    refusal,
    STRANGER,
} from './agenda-test-data';
import {
    calendarTaskOf,
    MEDICINE,
    MONDAY,
    PRIVATE_CREAM,
    THURSDAY,
    TUESDAY,
} from './calendar-task-test-data';

const ON_THURSDAY = new Date('2026-11-26T10:00:00.000Z');

describe('Feature: the partners check and uncheck a task (R17, R18)', () => {
    const agenda = new AgendaTestApp();

    beforeAll(() => agenda.start());
    afterAll(() => agenda.stop());
    beforeEach(() => agenda.reset());

    const taskOf = async (userId: string) =>
        CalendarTaskListResponseSchema.parse(
            (await agenda.listTasks(userId)).body,
        ).items[0];

    describe('Scenario: R18, the other partner catches up on Tuesday the occurrence of Monday', () => {
        it('answers 200 with today done, the series restarted today', async () => {
            const calendarTaskId = await agenda.createdTaskId(PARTNER_A);
            const response = await agenda.checkTask(
                PARTNER_B,
                calendarTaskId,
                MONDAY,
                TUESDAY,
            );
            expect(response).toMatchObject({
                status: 200,
                body: {
                    anchorOn: TUESDAY,
                    completions: [
                        {
                            scheduledOn: TUESDAY,
                            doneOn: TUESDAY,
                            doneBy: PARTNER_B,
                            recordedAt: NOW.toISOString(),
                        },
                    ],
                },
            });
            expect(await taskOf(PARTNER_B)).toEqual(calendarTaskOf(response));
        });

        it('writes one checked row, without the days, and nothing more when today is checked again', async () => {
            const calendarTaskId = await agenda.createdTaskId(PARTNER_A);
            await agenda.checkTask(PARTNER_B, calendarTaskId, MONDAY, TUESDAY);
            const again = await agenda.checkTask(
                PARTNER_A,
                calendarTaskId,
                TUESDAY,
                TUESDAY,
            );
            expect(again).toMatchObject({
                status: 200,
                body: { completions: [{ doneOn: TUESDAY, doneBy: PARTNER_B }] },
            });
            expect(
                await readAgendaEvents(agenda.prisma, calendarTaskId),
            ).toEqual([
                expect.objectContaining({
                    eventName: CalendarTaskCreatedEvent.EVENT_NAME,
                }),
                {
                    eventName: CalendarTaskCheckedEvent.EVENT_NAME,
                    coupleId: COUPLE_ID,
                    aggregateId: calendarTaskId,
                    userId: PARTNER_B,
                    version: 2,
                    published: false,
                    eventData: {
                        visibility: 'SHARED',
                        title: MEDICINE.title,
                        day: TUESDAY,
                    },
                },
            ]);
        });
    });

    describe('Scenario: R18, « le jour prévu » keeps the series', () => {
        it('answers 200, the first day unchanged', async () => {
            const calendarTaskId = await agenda.createdTaskId(PARTNER_A);
            expect(
                await agenda.checkTask(
                    PARTNER_A,
                    calendarTaskId,
                    MONDAY,
                    MONDAY,
                ),
            ).toMatchObject({ status: 200, body: { anchorOn: MONDAY } });
        });
    });

    describe('Scenario: R17, the other partner unchecks it', () => {
        it('answers 204, the completion gone, the series still restarted', async () => {
            const calendarTaskId = await agenda.createdTaskId(PARTNER_A);
            await agenda.checkTask(PARTNER_A, calendarTaskId, MONDAY, TUESDAY);
            expect(
                await agenda.uncheckTask(PARTNER_B, calendarTaskId, TUESDAY),
            ).toEqual({ status: 204, body: null });
            expect(await taskOf(PARTNER_A)).toMatchObject({
                anchorOn: TUESDAY,
                completions: [],
            });
            const events = await readAgendaEvents(
                agenda.prisma,
                calendarTaskId,
            );
            expect(events.at(-1)).toMatchObject({
                eventName: CalendarTaskUncheckedEvent.EVENT_NAME,
                userId: PARTNER_B,
                version: 3,
            });
        });
    });

    describe('Scenario: R15, R18, an occurrence that cannot be checked', () => {
        it.each([
            [
                'a day the task does not fall',
                TUESDAY,
                TUESDAY,
                AgendaExceptionCodeEnum.CALENDAR_TASK_OCCURRENCE_INVALID,
                'Not a day the calendar task falls',
            ],
            [
                'an occurrence to come',
                THURSDAY,
                THURSDAY,
                AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_DUE,
                'The calendar task is not due yet',
            ],
            [
                'a day it was done neither then nor today',
                MONDAY,
                '2026-11-22',
                AgendaExceptionCodeEnum.CALENDAR_TASK_DONE_DAY_INVALID,
                'A calendar task is done the day it falls or today',
            ],
        ])(
            'answers 422 for %s',
            async (_label, scheduledOn, doneOn, code, message) => {
                const calendarTaskId = await agenda.createdTaskId(PARTNER_A);
                expect(
                    await agenda.checkTask(
                        PARTNER_A,
                        calendarTaskId,
                        scheduledOn,
                        doneOn,
                    ),
                ).toEqual(refusal(422, code, message));
            },
        );

        it('answers 422 for the late occurrence once the next one has come', async () => {
            const calendarTaskId = await agenda.createdTaskId(PARTNER_A);
            agenda.clock.setNow(ON_THURSDAY);
            expect(
                await agenda.checkTask(
                    PARTNER_A,
                    calendarTaskId,
                    MONDAY,
                    THURSDAY,
                ),
            ).toEqual(
                refusal(
                    422,
                    AgendaExceptionCodeEnum.CALENDAR_TASK_OCCURRENCE_PASSED,
                    'A later occurrence of the calendar task has come',
                ),
            );
        });

        it('answers 422 for a day that is not one', async () => {
            const calendarTaskId = await agenda.createdTaskId(PARTNER_A);
            const response = await agenda.checkTask(
                PARTNER_A,
                calendarTaskId,
                '2026-11-31',
                TUESDAY,
            );
            expect(response.status).toBe(422);
        });
    });

    describe('Scenario: R20, a task the partner cannot reach', () => {
        it('answers 404 to check or uncheck the private task of the other, or a task of another couple', async () => {
            const secretId = await agenda.createdTaskId(
                PARTNER_A,
                PRIVATE_CREAM,
            );
            const sharedId = await agenda.createdTaskId(PARTNER_A);
            const notFound = refusal(
                404,
                AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_FOUND,
                'Calendar task not found',
            );
            expect(
                await agenda.checkTask(PARTNER_B, secretId, MONDAY, MONDAY),
            ).toEqual(notFound);
            expect(
                await agenda.uncheckTask(PARTNER_B, secretId, MONDAY),
            ).toEqual(notFound);
            expect(
                await agenda.checkTask(STRANGER, sharedId, MONDAY, MONDAY),
            ).toEqual(notFound);
        });
    });
});
