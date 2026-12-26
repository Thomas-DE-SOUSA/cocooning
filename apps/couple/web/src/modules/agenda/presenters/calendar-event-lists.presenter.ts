import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type {
    CalendarEventListResponse,
    CalendarEventResponse,
} from '@cocooning/couple-contract/agenda';
import { ok, type Result } from '@cocooning/shared-kernel/utils';

// The readings of the agenda as one list: the first refusal wins, and an event that touches two ranges is kept once.
export function mergeCalendarEventLists(
    readings: readonly Result<CalendarEventListResponse, ApiError>[],
): Result<CalendarEventListResponse, ApiError> {
    const byId = new Map<string, CalendarEventResponse>();
    for (const reading of readings) {
        if (!reading.success) return reading;
        for (const event of reading.value.items) {
            byId.set(event.calendarEventId, event);
        }
    }
    return ok({ items: [...byId.values()] });
}
