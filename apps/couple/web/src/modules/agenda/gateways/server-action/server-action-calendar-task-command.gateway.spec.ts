import type { CalendarTaskForm } from '@cocooning/couple-client-business-logic/agenda';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { ok } from '@cocooning/shared-kernel/utils';
import { ServerActionCalendarTaskCommandGateway } from './server-action-calendar-task-command.gateway';

const TASK_ID = '01936b2e-7c4a-7000-8000-0000000000c1';
const PLANTS: CalendarTaskForm = {
    title: 'Arroser les plantes',
    audience: 'BOTH',
    isPrivate: false,
    intervalDays: 2,
    startsOn: '2026-12-08',
    endsOn: null,
    reminderAt: null,
};
const rejects = () => Promise.reject(new TypeError('Failed to fetch'));
const answers = () => Promise.resolve(ok(null));

const COMMANDS = [
    'createCalendarTask',
    'editCalendarTask',
    'deleteCalendarTask',
    'checkCalendarTask',
    'uncheckCalendarTask',
] as const;

function sendCommand(
    gateway: ServerActionCalendarTaskCommandGateway,
    command: (typeof COMMANDS)[number],
) {
    if (command === 'createCalendarTask') {
        return gateway.createCalendarTask(PLANTS);
    }
    if (command === 'editCalendarTask') {
        return gateway.editCalendarTask(TASK_ID, PLANTS, true);
    }
    if (command === 'deleteCalendarTask') {
        return gateway.deleteCalendarTask(TASK_ID);
    }
    if (command === 'checkCalendarTask') {
        return gateway.checkCalendarTask({
            calendarTaskId: TASK_ID,
            scheduledOn: '2026-12-07',
            doneOn: '2026-12-08',
        });
    }
    return gateway.uncheckCalendarTask(TASK_ID, '2026-12-08');
}

describe('Feature: task commands through the server actions', () => {
    it('gives each action what the inputs held, the task id and the days', async () => {
        const sent: string[] = [];
        const gateway = new ServerActionCalendarTaskCommandGateway({
            createCalendarTask: (input) => {
                sent.push(
                    `${input.intervalDays}|${input.endsOn}|${input.hasReminder}`,
                );
                return answers();
            },
            editCalendarTask: (id, input, isOwner) => {
                sent.push(`${id}|${input.reminderAt}|${isOwner}`);
                return answers();
            },
            deleteCalendarTask: (id) => {
                sent.push(id);
                return answers();
            },
            checkCalendarTask: (id, scheduledOn, doneOn) => {
                sent.push(`${id}|${scheduledOn}|${doneOn}`);
                return answers();
            },
            uncheckCalendarTask: (id, scheduledOn) => {
                sent.push(`${id}|${scheduledOn}`);
                return answers();
            },
        });

        for (const command of COMMANDS) {
            expect((await sendCommand(gateway, command)).success).toBe(true);
        }
        expect(sent).toEqual([
            '2||false',
            `${TASK_ID}||true`,
            TASK_ID,
            `${TASK_ID}|2026-12-07|2026-12-08`,
            `${TASK_ID}|2026-12-08`,
        ]);
    });

    it.each(COMMANDS)(
        'gives a network error instead of rejecting for %s',
        async (command) => {
            const gateway = new ServerActionCalendarTaskCommandGateway({
                createCalendarTask: rejects,
                editCalendarTask: rejects,
                deleteCalendarTask: rejects,
                checkCalendarTask: rejects,
                uncheckCalendarTask: rejects,
            });

            const result = await sendCommand(gateway, command);

            expect(result.success === false && result.error.code).toBe(
                ApiErrorCodeEnum.NETWORK_ERROR,
            );
        },
    );
});
