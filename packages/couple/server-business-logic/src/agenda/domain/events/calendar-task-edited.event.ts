import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarTaskEventParams,
    toCalendarTaskDomainEventParams,
} from './calendar-task-event-params';

// R19, R21: an edit notifies nobody.
export class CalendarTaskEditedEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'agenda.calendar-task.edited' as const;

    constructor(params: CalendarTaskEventParams<null>) {
        super(
            toCalendarTaskDomainEventParams(
                CalendarTaskEditedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
