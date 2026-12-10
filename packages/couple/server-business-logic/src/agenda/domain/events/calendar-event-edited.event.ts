import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarEventEventParams,
    type CalendarEventFactData,
    toDomainEventParams,
} from './calendar-event-event-params';

export class CalendarEventEditedEvent extends DomainEventBase<CalendarEventFactData> {
    static readonly EVENT_NAME = 'agenda.calendar-event.edited' as const;

    constructor(params: CalendarEventEventParams<CalendarEventFactData>) {
        super(toDomainEventParams(CalendarEventEditedEvent.EVENT_NAME, params));
    }
}
