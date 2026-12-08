import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { TestResponse } from '../shared/app/test-client';
import { CalendarLabelRequests } from './calendar-label-requests';
import {
    type CalendarTaskBody,
    calendarTaskOf,
    MEDICINE,
} from './calendar-task-test-data';

const withTask = (route: string, calendarTaskId: string): string =>
    route.replace(':calendarTaskId', calendarTaskId);

const withCompletion = (
    route: string,
    calendarTaskId: string,
    scheduledOn: string,
): string =>
    withTask(route, calendarTaskId).replace(':scheduledOn', scheduledOn);

// One method per task route of the agenda, sent as a partner signed in at the clock of the test app.
export abstract class CalendarTaskRequests extends CalendarLabelRequests {
    listTasks(userId: string): Promise<TestResponse> {
        return this.as(userId).get(ApiRouterEnum.CALENDAR_TASK_LIST);
    }

    createTask(
        userId: string,
        body: CalendarTaskBody = MEDICINE,
    ): Promise<TestResponse> {
        return this.as(userId).post(ApiRouterEnum.CALENDAR_TASK_CREATE, body);
    }

    async createdTaskId(
        userId: string,
        body: CalendarTaskBody = MEDICINE,
    ): Promise<string> {
        return calendarTaskOf(await this.createTask(userId, body))
            .calendarTaskId;
    }

    editTask(
        userId: string,
        calendarTaskId: string,
        body: CalendarTaskBody,
    ): Promise<TestResponse> {
        return this.as(userId).put(
            withTask(ApiRouterEnum.CALENDAR_TASK_EDIT, calendarTaskId),
            body,
        );
    }

    deleteTask(userId: string, calendarTaskId: string): Promise<TestResponse> {
        return this.as(userId).delete(
            withTask(ApiRouterEnum.CALENDAR_TASK_DELETE, calendarTaskId),
        );
    }

    checkTask(
        userId: string,
        calendarTaskId: string,
        scheduledOn: string,
        doneOn: string,
    ): Promise<TestResponse> {
        return this.as(userId).put(
            withCompletion(
                ApiRouterEnum.CALENDAR_TASK_CHECK,
                calendarTaskId,
                scheduledOn,
            ),
            { doneOn },
        );
    }

    uncheckTask(
        userId: string,
        calendarTaskId: string,
        scheduledOn: string,
    ): Promise<TestResponse> {
        return this.as(userId).delete(
            withCompletion(
                ApiRouterEnum.CALENDAR_TASK_UNCHECK,
                calendarTaskId,
                scheduledOn,
            ),
        );
    }
}
