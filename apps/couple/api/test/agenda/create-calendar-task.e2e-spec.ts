import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import { readAgendaEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { CalendarTaskCreatedEvent } from '@cocooning/couple-server-business-logic/agenda';
import { AgendaTestApp } from './agenda-test-app';
import { ALONE, COUPLE_ID, NOW, PARTNER_A, refusal } from './agenda-test-data';
import {
    calendarTaskOf,
    MEDICINE,
    PRIVATE_CREAM,
} from './calendar-task-test-data';

describe('Feature: a partner creates a task (R15, R20)', () => {
    const agenda = new AgendaTestApp();

    beforeAll(() => agenda.start());
    afterAll(() => agenda.stop());
    beforeEach(() => agenda.reset());

    describe('Scenario: a partner of a formed couple', () => {
        it('answers 201 with the task, without completion', async () => {
            const response = await agenda.createTask(PARTNER_A, {
                ...MEDICINE,
                title: '  Médicament du chat ',
            });
            expect(response).toEqual({
                status: 201,
                body: {
                    calendarTaskId: calendarTaskOf(response).calendarTaskId,
                    ownerId: PARTNER_A,
                    isOwner: true,
                    ...MEDICINE,
                    completions: [],
                    updatedAt: NOW.toISOString(),
                },
            });
        });

        it('writes its outbox row, with the title and the first day (decision 0081)', async () => {
            const calendarTaskId = await agenda.createdTaskId(PARTNER_A);
            expect(
                await readAgendaEvents(agenda.prisma, calendarTaskId),
            ).toEqual([
                {
                    eventName: CalendarTaskCreatedEvent.EVENT_NAME,
                    coupleId: COUPLE_ID,
                    aggregateId: calendarTaskId,
                    userId: PARTNER_A,
                    version: 1,
                    published: false,
                    eventData: {
                        ownerId: PARTNER_A,
                        visibility: 'SHARED',
                        title: MEDICINE.title,
                        day: MEDICINE.anchorOn,
                    },
                },
            ]);
        });
    });

    describe('Scenario: R20, a task kept "rien que pour moi"', () => {
        it('creates it for its author', async () => {
            const response = await agenda.createTask(PARTNER_A, PRIVATE_CREAM);
            expect(response.status).toBe(201);
        });

        it('refuses it done by both with 422', async () => {
            expect(
                await agenda.createTask(PARTNER_A, {
                    ...PRIVATE_CREAM,
                    audience: 'BOTH',
                }),
            ).toEqual(
                refusal(
                    422,
                    AgendaExceptionCodeEnum.CALENDAR_TASK_AUDIENCE_INVALID,
                    'A private calendar task is for its author only',
                ),
            );
        });
    });

    describe('Scenario: R15, a form the domain refuses', () => {
        it('answers 422 for a last day before the first', async () => {
            expect(
                await agenda.createTask(PARTNER_A, {
                    ...MEDICINE,
                    endsOn: '2026-11-22',
                }),
            ).toEqual(
                refusal(
                    422,
                    AgendaExceptionCodeEnum.CALENDAR_TASK_DAYS_INVALID,
                    'Invalid calendar task days',
                ),
            );
        });

        it('answers 422 for an interval out of bounds', async () => {
            const response = await agenda.createTask(PARTNER_A, {
                ...MEDICINE,
                intervalDays: 366,
            });
            expect(response.status).toBe(422);
        });
    });

    describe('Scenario: R4, a partner without a formed couple', () => {
        it('answers 404', async () => {
            expect(await agenda.createTask(ALONE)).toEqual(
                refusal(
                    404,
                    AgendaExceptionCodeEnum.CALENDAR_EVENT_COUPLE_NOT_PAIRED,
                    'The agenda needs a formed couple',
                ),
            );
        });
    });
});
