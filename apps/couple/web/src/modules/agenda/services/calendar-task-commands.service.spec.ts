import {
    CreateCalendarTaskUseCase,
    DeleteCalendarTaskUseCase,
    EditCalendarTaskUseCase,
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
    actOnCalendarTask,
    createCalendarTask,
    editCalendarTask,
} from './calendar-task-commands.service';

const TASK_ID = A_CALENDAR_TASK.calendarTaskId;
const PLANTS_INPUT = {
    title: ' Arroser les plantes ',
    audience: 'ME',
    isPrivate: true,
    intervalDays: '2',
    startsOn: '2026-12-08',
    endsOn: '',
    hasReminder: true,
    reminderAt: '20:00',
};
const THE_PLANTS = {
    title: 'Arroser les plantes',
    audience: 'OWNER',
    visibility: 'PRIVATE',
    intervalDays: 2,
    anchorOn: '2026-12-08',
    endsOn: null,
    reminderAt: '20:00',
};
const NOT_FOUND: ApiError = {
    code: ApiErrorCodeEnum.NOT_FOUND,
    message: 'Task not found',
    backendCode: 'CALENDAR_TASK_NOT_FOUND',
};

let gateway: FakeCalendarTasksGateway;
const create = (input: unknown) =>
    createCalendarTask(input, {
        t: (key) => key,
        createCalendarTask: new CreateCalendarTaskUseCase(gateway),
    });
const edit = (id: unknown, input: unknown, isOwner: unknown) =>
    editCalendarTask(id, input, isOwner, {
        t: (key) => key,
        editCalendarTask: new EditCalendarTaskUseCase(gateway),
    });
const remove = (id: unknown) =>
    actOnCalendarTask(id, (calendarTaskId) =>
        new DeleteCalendarTaskUseCase(gateway).execute(calendarTaskId),
    );

const isValidationError = (result: Awaited<ReturnType<typeof create>>) =>
    result.success === false &&
    result.error.code === ApiErrorCodeEnum.VALIDATION_ERROR;

describe('Feature: task commands sent by the server actions', () => {
    beforeEach(() => {
        gateway = new FakeCalendarTasksGateway();
    });

    it('R15, R20, adds the trimmed task, private, for its author', async () => {
        expect(await create(PLANTS_INPUT)).toEqual(ok(null));
        expect(gateway.calls).toEqual([
            { operation: 'create', request: THE_PLANTS },
        ]);
    });

    it('R19, edits the whole task, « Moi » of the other partner sent as the author’s partner', async () => {
        const shared = { ...PLANTS_INPUT, isPrivate: false };

        expect(await edit(TASK_ID, shared, false)).toEqual(ok(null));
        expect(gateway.calls).toEqual([
            {
                operation: 'edit',
                calendarTaskId: TASK_ID,
                request: {
                    ...THE_PLANTS,
                    audience: 'PARTNER',
                    visibility: 'SHARED',
                },
            },
        ]);
    });

    it('deletes a task by its id and gives back a refusal of the API', async () => {
        gateway.givenRefusal(NOT_FOUND);

        expect(await remove(TASK_ID)).toEqual(fail(NOT_FOUND));
        expect(gateway.calls).toEqual([
            { operation: 'delete', calendarTaskId: TASK_ID },
        ]);
    });

    it('refuses a form, an id or an author that is not one, without calling the API (core-frontend.md rule 14)', async () => {
        expect(isValidationError(await create({ title: '' }))).toBe(true);
        expect(
            isValidationError(await edit('note-1', PLANTS_INPUT, true)),
        ).toBe(true);
        expect(
            isValidationError(await edit(TASK_ID, PLANTS_INPUT, 'oui')),
        ).toBe(true);
        expect(isValidationError(await remove(42))).toBe(true);
        expect(gateway.calls).toEqual([]);
    });
});
