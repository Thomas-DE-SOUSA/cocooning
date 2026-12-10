import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarEventEventParams,
    type CalendarEventFactData,
    toDomainEventParams,
} from './calendar-event-event-params';

export type CalendarEventCreatedData = CalendarEventFactData & {
    readonly ownerId: string;
};

// The description belongs to the couple and stays out; the title and the day only for the notification (decision 0081).
export class CalendarEventCreatedEvent extends DomainEventBase<CalendarEventCreatedData> {
    static readonly EVENT_NAME = 'agenda.calendar-event.created' as const;

    constructor(params: CalendarEventEventParams<CalendarEventCreatedData>) {
        super(
            toDomainEventParams(CalendarEventCreatedEvent.EVENT_NAME, params),
        );
    }
}
