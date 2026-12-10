import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import { readAgendaEvents } from '@cocooning/couple-e2e-shared/fixtures';
import {
    CalendarTaskCreatedEvent,
    CalendarTaskDeletedEvent,
    CalendarTaskEditedEvent,
} from '@cocooning/couple-server-business-logic/agenda';
import { AgendaTestApp } from './agenda-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    refusal,
    STRANGER,
} from './agenda-test-data';
import {
    MEDICINE,
    PRIVATE_CREAM,
    UNKNOWN_CALENDAR_TASK_ID,
} from './calendar-task-test-data';

const NOT_FOUND = refusal(
    404,
    AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_FOUND,
    'Calendar task not found',
);
const PAW_CARE = {
    ...MEDICINE,
    title: 'Soin de la patte',
    audience: 'PARTNER',
    intervalDays: 2,
    endsOn: '2026-12-31',
    reminderAt: null,
};

describe('Feature: the partners list, edit and delete their tasks (R16, R19, R20)', () => {
    const agenda = new AgendaTestApp();

    beforeAll(() => agenda.start());
    afterAll(() => agenda.stop());
    beforeEach(() => agenda.reset());

    const titlesFor = async (userId: string) =>
        (
            (await agenda.listTasks(userId)).body as {
                items: { title: string }[];
            }
        ).items.map(({ title }) => title);

    describe('Scenario: R20, each partner lists the shared tasks and their own private ones', () => {
        it('answers 200 in creation order, the private task for its author only', async () => {
            await agenda.createTask(PARTNER_A);
            await agenda.createTask(PARTNER_A, PRIVATE_CREAM);
            expect(await titlesFor(PARTNER_A)).toEqual([
                'Médicament du chat',
                'Crème',
            ]);
            expect(await titlesFor(PARTNER_B)).toEqual(['Médicament du chat']);
            expect(await titlesFor(STRANGER)).toEqual([]);
        });
    });

    describe('Scenario: R19, the other partner edits a shared task', () => {
        it('answers 200 with the new values and writes an edited row', async () => {
            const calendarTaskId = await agenda.createdTaskId(PARTNER_A);
            const response = await agenda.editTask(
                PARTNER_B,
                calendarTaskId,
                PAW_CARE,
            );
            expect(response).toMatchObject({
                status: 200,
                body: {
                    calendarTaskId,
                    isOwner: false,
                    title: 'Soin de la patte',
                    intervalDays: 2,
                    endsOn: '2026-12-31',
                    reminderAt: null,
                },
            });
            const events = await readAgendaEvents(
                agenda.prisma,
                calendarTaskId,
            );
            expect(events[1]).toEqual({
                eventName: CalendarTaskEditedEvent.EVENT_NAME,
                coupleId: COUPLE_ID,
                aggregateId: calendarTaskId,
                userId: PARTNER_B,
                version: 2,
                published: false,
                eventData: {
                    visibility: 'SHARED',
                    title: 'Soin de la patte',
                    day: MEDICINE.anchorOn,
                },
            });
        });

        it('answers 403 when the other partner hides it from its author', async () => {
            const calendarTaskId = await agenda.createdTaskId(PARTNER_A, {
                ...MEDICINE,
                audience: 'OWNER',
            });
            expect(
                await agenda.editTask(PARTNER_B, calendarTaskId, {
                    ...PRIVATE_CREAM,
                }),
            ).toEqual(
                refusal(
                    403,
                    AgendaExceptionCodeEnum.CALENDAR_TASK_RESERVED_TO_OWNER,
                    'Reserved to the author of the calendar task',
                ),
            );
        });
    });

    describe('Scenario: R20, a task the partner cannot reach', () => {
        it('answers 404 to edit or delete the private task of the other, or a task of another couple', async () => {
            const secretId = await agenda.createdTaskId(
                PARTNER_A,
                PRIVATE_CREAM,
            );
            const sharedId = await agenda.createdTaskId(PARTNER_A);
            expect(
                await agenda.editTask(PARTNER_B, secretId, PAW_CARE),
            ).toEqual(NOT_FOUND);
            expect(await agenda.deleteTask(PARTNER_B, secretId)).toEqual(
                NOT_FOUND,
            );
            expect(await agenda.deleteTask(STRANGER, sharedId)).toEqual(
                NOT_FOUND,
            );
            expect(
                await agenda.editTask(
                    PARTNER_A,
                    UNKNOWN_CALENDAR_TASK_ID,
                    PAW_CARE,
                ),
            ).toEqual(NOT_FOUND);
            expect(await titlesFor(PARTNER_A)).toEqual([
                'Crème',
                'Médicament du chat',
            ]);
        });
    });

    describe('Scenario: R19, the other partner deletes a shared task', () => {
        it('answers 204, the task gone for both, with a deleted row', async () => {
            const calendarTaskId = await agenda.createdTaskId(PARTNER_A);
            expect(await agenda.deleteTask(PARTNER_B, calendarTaskId)).toEqual({
                status: 204,
                body: null,
            });
            expect(await titlesFor(PARTNER_A)).toEqual([]);
            expect(await agenda.deleteTask(PARTNER_A, calendarTaskId)).toEqual(
                NOT_FOUND,
            );
            const events = await readAgendaEvents(
                agenda.prisma,
                calendarTaskId,
            );
            expect(events.map(({ eventName }) => eventName)).toEqual([
                CalendarTaskCreatedEvent.EVENT_NAME,
                CalendarTaskDeletedEvent.EVENT_NAME,
            ]);
        });
    });
});
