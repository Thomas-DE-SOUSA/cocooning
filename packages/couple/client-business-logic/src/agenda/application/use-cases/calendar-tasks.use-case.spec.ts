import {
    CalendarEventAudienceEnum,
    CalendarEventVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import {
    A_CALENDAR_TASK,
    A_CALENDAR_TASK_LIST,
    A_TASK_OWNER_ID,
} from '../../../testing/calendar-tasks-fixtures';
import { FakeCalendarTasksGateway } from '../../../testing/fake-calendar-tasks.gateway';
import { ViewerAudienceEnum } from '../../domain/enums/viewer-audience.enum';
import type { CalendarTaskForm } from '../schemas/calendar-task-form.zod';
import { CheckCalendarTaskUseCase } from './check-calendar-task.use-case';
import { CreateCalendarTaskUseCase } from './create-calendar-task.use-case';
import { DeleteCalendarTaskUseCase } from './delete-calendar-task.use-case';
import { EditCalendarTaskUseCase } from './edit-calendar-task.use-case';
import { ListCalendarTasksUseCase } from './list-calendar-tasks.use-case';
import { UncheckCalendarTaskUseCase } from './uncheck-calendar-task.use-case';

const TASK_ID = A_CALENDAR_TASK.calendarTaskId;
const FORM: CalendarTaskForm = {
    title: 'Soin du chat',
    audience: ViewerAudienceEnum.ME,
    isPrivate: true,
    intervalDays: 2,
    startsOn: '2026-12-10',
    endsOn: '2027-01-31',
    reminderAt: '20:30',
};
const REQUEST = {
    title: 'Soin du chat',
    audience: CalendarEventAudienceEnum.OWNER,
    visibility: CalendarEventVisibilityEnum.PRIVATE,
    intervalDays: 2,
    anchorOn: '2026-12-10',
    endsOn: '2027-01-31',
    reminderAt: '20:30',
};
const PASSED = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'A later occurrence of the calendar task has come',
    backendCode: 'CALENDAR_TASK_OCCURRENCE_PASSED',
};

describe('Feature: the tasks of the couple from the PWA', () => {
    let gateway: FakeCalendarTasksGateway;

    beforeEach(() => {
        gateway = new FakeCalendarTasksGateway();
    });

    it('lists the tasks I may see (R16, R20)', async () => {
        await expect(
            new ListCalendarTasksUseCase(gateway).execute(),
        ).resolves.toEqual(ok(A_CALENDAR_TASK_LIST));
        expect(gateway.calls).toEqual([{ operation: 'list' }]);
    });

    it('creates a task for me alone, kept for me, from its author (R15, R20)', async () => {
        await expect(
            new CreateCalendarTaskUseCase(gateway).execute(FORM),
        ).resolves.toEqual(ok({ ...A_CALENDAR_TASK, ...REQUEST }));
        expect(gateway.calls).toEqual([
            { operation: 'create', request: REQUEST },
        ]);
    });

    it('sends « Moi » chosen by the other partner as the partner of the author (R19)', async () => {
        const shared = {
            ...FORM,
            isPrivate: false,
            endsOn: null,
            reminderAt: null,
        };
        await new EditCalendarTaskUseCase(gateway).execute(
            TASK_ID,
            shared,
            false,
        );
        expect(gateway.calls).toEqual([
            {
                operation: 'edit',
                calendarTaskId: TASK_ID,
                request: {
                    ...REQUEST,
                    audience: CalendarEventAudienceEnum.PARTNER,
                    visibility: CalendarEventVisibilityEnum.SHARED,
                    endsOn: null,
                    reminderAt: null,
                },
            },
        ]);
    });

    it('deletes a task (R19)', async () => {
        await expect(
            new DeleteCalendarTaskUseCase(gateway).execute(TASK_ID),
        ).resolves.toEqual(ok(null));
        expect(gateway.calls).toEqual([
            { operation: 'delete', calendarTaskId: TASK_ID },
        ]);
    });

    it('checks an occurrence done on a day and returns the task (R17, R18)', async () => {
        const check = {
            calendarTaskId: TASK_ID,
            scheduledOn: '2026-12-07',
            doneOn: '2026-12-08',
        };
        await expect(
            new CheckCalendarTaskUseCase(gateway).execute(check),
        ).resolves.toEqual(
            ok({
                ...A_CALENDAR_TASK,
                completions: [
                    {
                        scheduledOn: '2026-12-07',
                        doneOn: '2026-12-08',
                        doneBy: A_TASK_OWNER_ID,
                        recordedAt: '2026-12-07T07:12:00.000Z',
                    },
                ],
            }),
        );
        expect(gateway.calls).toEqual([{ operation: 'check', ...check }]);
    });

    it('unchecks an occurrence (R17)', async () => {
        await expect(
            new UncheckCalendarTaskUseCase(gateway).execute(
                TASK_ID,
                '2026-12-07',
            ),
        ).resolves.toEqual(ok(null));
        expect(gateway.calls).toEqual([
            {
                operation: 'uncheck',
                calendarTaskId: TASK_ID,
                scheduledOn: '2026-12-07',
            },
        ]);
    });

    it('returns an occurrence replaced by the next one, refused by the API, unchanged (R18)', async () => {
        gateway.givenRefusal(PASSED);
        await expect(
            new CheckCalendarTaskUseCase(gateway).execute({
                calendarTaskId: TASK_ID,
                scheduledOn: '2026-12-07',
                doneOn: '2026-12-10',
            }),
        ).resolves.toEqual(fail(PASSED));
    });
});
