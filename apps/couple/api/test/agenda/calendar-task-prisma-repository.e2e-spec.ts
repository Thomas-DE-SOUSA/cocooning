import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import { createTestCalendarTasks } from '@cocooning/couple-e2e-shared/fixtures';
import {
    type CalendarTask,
    CalendarTaskRepository,
} from '@cocooning/couple-server-business-logic/agenda';
import { AgendaTestApp } from './agenda-test-app';
import {
    COUPLE_ID,
    NOW,
    OTHER_COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
} from './agenda-test-data';
import {
    MONDAY,
    PRIVATE_CREAM,
    UNKNOWN_CALENDAR_TASK_ID,
} from './calendar-task-test-data';

describe('Feature: the Prisma adapter of CalendarTaskRepository', () => {
    const agenda = new AgendaTestApp();
    let repository: CalendarTaskRepository;

    beforeAll(async () => {
        await agenda.start();
        repository = agenda.nestApp.get(CalendarTaskRepository);
    });
    afterAll(() => agenda.stop());
    beforeEach(() => agenda.reset());

    const found = async (userId: string, calendarTaskId: string) => {
        const task = await repository.findVisibleById(
            COUPLE_ID,
            userId,
            calendarTaskId,
        );
        if (task === null) throw new Error(`${calendarTaskId} not found`);
        return task;
    };

    const check = (task: CalendarTask) =>
        task.check(PARTNER_A, { scheduledOn: MONDAY, doneOn: MONDAY }, NOW);

    it('reads a task with its completions, never for another couple nor the private task of the other', async () => {
        const sharedId = await agenda.createdTaskId(PARTNER_A);
        const secretId = await agenda.createdTaskId(PARTNER_A, PRIVATE_CREAM);
        const task = await found(PARTNER_B, sharedId);
        check(task);
        await repository.save(task);
        expect((await found(PARTNER_A, sharedId)).toSnapshot()).toMatchObject({
            version: 2,
            completions: [
                {
                    scheduledOn: MONDAY,
                    doneOn: MONDAY,
                    doneBy: PARTNER_A,
                    recordedAt: NOW.toISOString(),
                },
            ],
        });
        await expect(
            repository.findVisibleById(COUPLE_ID, PARTNER_B, secretId),
        ).resolves.toBeNull();
        await expect(
            repository.findVisibleById(OTHER_COUPLE_ID, STRANGER, sharedId),
        ).resolves.toBeNull();
        await expect(
            repository.findVisible(OTHER_COUPLE_ID, STRANGER),
        ).resolves.toEqual([]);
    });

    it('refuses a stale save with CALENDAR_TASK_VERSION_CONFLICT', async () => {
        const calendarTaskId = await agenda.createdTaskId(PARTNER_A);
        const first = await found(PARTNER_A, calendarTaskId);
        const second = await found(PARTNER_B, calendarTaskId);
        check(first);
        check(second);
        await repository.save(first);
        await expect(repository.save(second)).rejects.toMatchObject({
            code: AgendaExceptionCodeEnum.CALENDAR_TASK_VERSION_CONFLICT,
        });
    });

    it('answers CALENDAR_TASK_DATA_CORRUPTED for an unknown audience', async () => {
        await createTestCalendarTasks(agenda.prisma, [
            {
                calendarTaskId: UNKNOWN_CALENDAR_TASK_ID,
                coupleId: COUPLE_ID,
                ownerId: PARTNER_A,
                title: 'Abîmée',
                audience: 'FRIENDS',
                visibility: 'SHARED',
                intervalDays: 3,
                anchorOn: MONDAY,
                createdAt: NOW,
            },
        ]);
        await expect(
            repository.findVisible(COUPLE_ID, PARTNER_A),
        ).rejects.toMatchObject({
            code: AgendaExceptionCodeEnum.CALENDAR_TASK_DATA_CORRUPTED,
        });
    });
});
