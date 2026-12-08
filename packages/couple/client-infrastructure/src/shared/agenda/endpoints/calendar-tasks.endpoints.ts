import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';

export type CalendarTasksEndpoints = {
    readonly calendarTasks: string;
    readonly calendarTask: (calendarTaskId: string) => string;
    readonly completion: (
        calendarTaskId: string,
        scheduledOn: string,
    ) => string;
};

export function resolveCalendarTasksEndpoints(
    apiBaseUrl: string,
): CalendarTasksEndpoints {
    return {
        calendarTasks: resolveRoute(
            apiBaseUrl,
            ApiRouterEnum.CALENDAR_TASK_LIST,
        ),
        calendarTask: (calendarTaskId) =>
            resolveRoute(apiBaseUrl, ApiRouterEnum.CALENDAR_TASK_EDIT, {
                calendarTaskId,
            }),
        completion: (calendarTaskId, scheduledOn) =>
            resolveRoute(apiBaseUrl, ApiRouterEnum.CALENDAR_TASK_CHECK, {
                calendarTaskId,
                scheduledOn,
            }),
    };
}
