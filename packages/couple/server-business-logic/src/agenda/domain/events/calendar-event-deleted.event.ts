import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarEventEventParams,
    type CalendarEventFactData,
    toDomainEventParams,
} from './calendar-event-event-params';

export class CalendarEventDeletedEvent extends DomainEventBase<CalendarEventFactData> {
    static readonly EVENT_NAME = 'agenda.calendar-event.deleted' as const;

    constructor(params: CalendarEventEventParams<CalendarEventFactData>) {
        super(
            toDomainEventParams(CalendarEventDeletedEvent.EVENT_NAME, params),
        );
    }
}
