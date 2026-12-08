import type { RouteGroup } from '../route-group';

// Create and list share one path, get, edit and delete another: the HTTP verb tells them apart. Labels and tasks likewise; a completion is checked and unchecked on one path.
export const AgendaRouteEnum = {
    CALENDAR_EVENT_CREATE: '/calendar-events',
    CALENDAR_EVENT_LIST: '/calendar-events',
    CALENDAR_EVENT_GET: '/calendar-events/:calendarEventId',
    CALENDAR_EVENT_EDIT: '/calendar-events/:calendarEventId',
    CALENDAR_EVENT_DELETE: '/calendar-events/:calendarEventId',
    CALENDAR_EVENT_SHARE: '/calendar-events/:calendarEventId/share',
    CALENDAR_EVENT_MAKE_PRIVATE:
        '/calendar-events/:calendarEventId/make-private',
    CALENDAR_LABEL_LIST: '/calendar-labels',
    CALENDAR_LABEL_CREATE: '/calendar-labels',
    CALENDAR_LABEL_EDIT: '/calendar-labels/:calendarLabelId',
    CALENDAR_LABEL_DELETE: '/calendar-labels/:calendarLabelId',
    CALENDAR_TASK_LIST: '/calendar-tasks',
    CALENDAR_TASK_CREATE: '/calendar-tasks',
    CALENDAR_TASK_EDIT: '/calendar-tasks/:calendarTaskId',
    CALENDAR_TASK_DELETE: '/calendar-tasks/:calendarTaskId',
    CALENDAR_TASK_CHECK:
        '/calendar-tasks/:calendarTaskId/completions/:scheduledOn',
    CALENDAR_TASK_UNCHECK:
        '/calendar-tasks/:calendarTaskId/completions/:scheduledOn',
} as const satisfies RouteGroup;
