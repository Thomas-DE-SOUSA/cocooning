import type {
    CalendarTaskListResponse,
    CalendarTaskResponse,
} from '@cocooning/couple-contract/agenda';
import type { CalendarTaskView } from '@cocooning/couple-server-business-logic/agenda';

// Dates cross the wire as ISO strings (contracts.md rule 4).
export const toCalendarTaskResponse = (
    view: CalendarTaskView,
): CalendarTaskResponse => ({
    ...view,
    completions: view.completions.map((completion) => ({
        ...completion,
        recordedAt: completion.recordedAt.toISOString(),
    })),
    updatedAt: view.updatedAt.toISOString(),
});

export const toCalendarTaskListResponse = (
    views: ReadonlyArray<CalendarTaskView>,
): CalendarTaskListResponse => ({
    items: views.map(toCalendarTaskResponse),
});
