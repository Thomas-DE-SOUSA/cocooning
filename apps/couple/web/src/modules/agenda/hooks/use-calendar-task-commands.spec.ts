import type { CalendarTaskForm } from '@cocooning/couple-client-business-logic/agenda';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { fail } from '@cocooning/shared-kernel/utils';
import { act, renderHook } from '@testing-library/react';
import { FakeCalendarTaskCommandGateway } from '../gateways/fake/fake-calendar-task-command.gateway';
import { useCalendarTaskCommands } from './use-calendar-task-commands';

const TASK_ID = '01936b2e-7c4a-7000-8000-0000000000c1';
const PASSED: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Occurrence passed',
    backendCode: 'CALENDAR_TASK_OCCURRENCE_PASSED',
};

const PLANTS: CalendarTaskForm = {
    title: 'Arroser les plantes',
    audience: 'BOTH',
    isPrivate: false,
    intervalDays: 2,
    startsOn: '2026-12-08',
    endsOn: null,
    reminderAt: '20:00',
};

function renderCommands(gateway: FakeCalendarTaskCommandGateway) {
    const events: string[] = [];
    const { result } = renderHook(() =>
        useCalendarTaskCommands({
            gateway,
            onDone: (command) => events.push(`${command}:done`),
            onFailed: (command, error) =>
                events.push(`${command}:${error.backendCode}`),
        }),
    );
    return { result, events };
}

describe('Feature: the commands of the task rows and sheet', () => {
    it('R15, R19, adds, saves the whole task for who fills it, and deletes', async () => {
        const gateway = new FakeCalendarTaskCommandGateway();
        const { result, events } = renderCommands(gateway);

        await act(async () => result.current.createCalendarTask(PLANTS));
        await act(async () =>
            result.current.saveCalendarTask(TASK_ID, PLANTS, false),
        );
        await act(async () => result.current.deleteCalendarTask(TASK_ID));

        expect(gateway.calls).toEqual([
            { operation: 'createCalendarTask', form: PLANTS },
            {
                operation: 'editCalendarTask',
                calendarTaskId: TASK_ID,
                form: PLANTS,
                isOwner: false,
            },
            { operation: 'deleteCalendarTask', calendarTaskId: TASK_ID },
        ]);
        expect(events).toEqual([
            'CREATE_CALENDAR_TASK:done',
            'SAVE_CALENDAR_TASK:done',
            'DELETE_CALENDAR_TASK:done',
        ]);
    });

    it('R18, checks an occurrence done on a given day and reports it done', async () => {
        const gateway = new FakeCalendarTaskCommandGateway();
        const { result, events } = renderCommands(gateway);
        const command = {
            calendarTaskId: TASK_ID,
            scheduledOn: '2026-12-07',
            doneOn: '2026-12-08',
        };

        await act(async () => result.current.checkCalendarTask(command));

        expect(gateway.calls).toEqual([
            { operation: 'checkCalendarTask', command },
        ]);
        expect(events).toEqual(['CHECK_CALENDAR_TASK:done']);
    });

    it('R17, unchecks an occurrence', async () => {
        const gateway = new FakeCalendarTaskCommandGateway();
        const { result, events } = renderCommands(gateway);

        await act(async () =>
            result.current.uncheckCalendarTask(TASK_ID, '2026-12-08'),
        );

        expect(gateway.calls).toEqual([
            {
                operation: 'uncheckCalendarTask',
                calendarTaskId: TASK_ID,
                scheduledOn: '2026-12-08',
            },
        ]);
        expect(events).toEqual(['UNCHECK_CALENDAR_TASK:done']);
    });

    it('reports a refusal of the API with its code', async () => {
        const gateway = new FakeCalendarTaskCommandGateway();
        gateway.givenOutcome('checkCalendarTask', fail(PASSED));
        const { result, events } = renderCommands(gateway);

        await act(async () =>
            result.current.checkCalendarTask({
                calendarTaskId: TASK_ID,
                scheduledOn: '2026-12-07',
                doneOn: '2026-12-08',
            }),
        );

        expect(events).toEqual([
            'CHECK_CALENDAR_TASK:CALENDAR_TASK_OCCURRENCE_PASSED',
        ]);
    });

    it('says which command runs while the API answers', async () => {
        const gateway = new FakeCalendarTaskCommandGateway();
        const release = gateway.holdAnswers();
        const { result } = renderCommands(gateway);

        act(() => result.current.uncheckCalendarTask(TASK_ID, '2026-12-08'));

        expect(result.current.pending).toBe('UNCHECK_CALENDAR_TASK');
        expect(result.current.isBusy).toBe(true);
        await act(async () => release());
        expect(result.current.pending).toBeNull();
    });
});
