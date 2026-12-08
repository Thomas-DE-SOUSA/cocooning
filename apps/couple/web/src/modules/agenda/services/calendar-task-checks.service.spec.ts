import {
    CheckCalendarTaskUseCase,
    UncheckCalendarTaskUseCase,
} from '@cocooning/couple-client-business-logic/agenda';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    A_CALENDAR_TASK,
    FakeCalendarTasksGateway,
} from '@cocooning/couple-client-business-logic/testing';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import {
    checkCalendarTask,
    uncheckCalendarTask,
} from './calendar-task-checks.service';

const TASK_ID = A_CALENDAR_TASK.calendarTaskId;
const PASSED: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Occurrence passed',
    backendCode: 'CALENDAR_TASK_OCCURRENCE_PASSED',
};

let gateway: FakeCalendarTasksGateway;
const check = (id: unknown, scheduledOn: unknown, doneOn: unknown) =>
    checkCalendarTask(
        id,
        scheduledOn,
        doneOn,
        new CheckCalendarTaskUseCase(gateway),
    );
const uncheck = (id: unknown, scheduledOn: unknown) =>
    uncheckCalendarTask(
        id,
        scheduledOn,
        new UncheckCalendarTaskUseCase(gateway),
    );

describe('Feature: task checks sent by the server actions (R17, R18)', () => {
    beforeEach(() => {
        gateway = new FakeCalendarTasksGateway();
    });

    it('checks the occurrence of a day, done that day or today', async () => {
        expect(await check(TASK_ID, '2026-12-07', '2026-12-08')).toEqual(
            ok(null),
        );
        expect(gateway.calls).toEqual([
            {
                operation: 'check',
                calendarTaskId: TASK_ID,
                scheduledOn: '2026-12-07',
                doneOn: '2026-12-08',
            },
        ]);
    });

    it('unchecks the occurrence of a day', async () => {
        expect(await uncheck(TASK_ID, '2026-12-07')).toEqual(ok(null));
        expect(gateway.calls).toEqual([
            {
                operation: 'uncheck',
                calendarTaskId: TASK_ID,
                scheduledOn: '2026-12-07',
            },
        ]);
    });

    it.each([
        ['a task id that is not one', 'note-1', '2026-12-07', '2026-12-08'],
        ['a day that is not one', TASK_ID, '7 décembre', '2026-12-08'],
        ['a done day that is not one', TASK_ID, '2026-12-07', null],
    ])(
        'refuses %s without calling the API (core-frontend.md rule 14)',
        async (_case, id, scheduledOn, doneOn) => {
            const result = await check(id, scheduledOn, doneOn);

            expect(result.success === false && result.error.code).toBe(
                ApiErrorCodeEnum.VALIDATION_ERROR,
            );
            expect(gateway.calls).toEqual([]);
        },
    );

    it('gives back the refusal of the API: the other phone caught it up first', async () => {
        gateway.givenRefusal(PASSED);

        expect(await check(TASK_ID, '2026-12-07', '2026-12-08')).toEqual(
            fail(PASSED),
        );
    });
});
