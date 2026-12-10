import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarEventEventParams,
    type CalendarEventFactData,
    toDomainEventParams,
} from './calendar-event-event-params';

export class CalendarEventMadePrivateEvent extends DomainEventBase<CalendarEventFactData> {
    static readonly EVENT_NAME = 'agenda.calendar-event.made-private' as const;

    constructor(params: CalendarEventEventParams<CalendarEventFactData>) {
        super(
            toDomainEventParams(
                CalendarEventMadePrivateEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
