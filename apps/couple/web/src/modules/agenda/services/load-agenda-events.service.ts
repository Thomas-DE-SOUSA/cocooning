import 'server-only';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { CalendarEventListResponse } from '@cocooning/couple-contract/agenda';
import type { Result } from '@cocooning/shared-kernel/utils';
import { mergeCalendarEventLists } from '../presenters/calendar-event-lists.presenter';
import {
    type AgendaRanges,
    listAgendaRanges,
} from '../presenters/month-grid.presenter';
import { loadCalendarEvents } from './load-calendar-events.service';

// The month shown and the two around it, so that a swipe shows the next one filled (decision 0084). The API reads
// CALENDAR_EVENT_RANGE_MAX_DAYS at most: one reading per grid, three or four, all at once.
export async function loadAgendaEvents(
    ranges: AgendaRanges,
): Promise<Result<CalendarEventListResponse, ApiError>> {
    const readings = await Promise.all(
        listAgendaRanges(ranges).map(loadCalendarEvents),
    );
    return mergeCalendarEventLists(readings);
}
