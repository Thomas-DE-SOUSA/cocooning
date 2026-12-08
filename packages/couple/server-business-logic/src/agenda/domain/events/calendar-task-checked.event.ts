import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarTaskEventParams,
    toCalendarTaskDomainEventParams,
} from './calendar-task-event-params';

// R17: the days stay out of the event, they belong to the couple (core.md rule 33).
export class CalendarTaskCheckedEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'agenda.calendar-task.checked' as const;

    constructor(params: CalendarTaskEventParams<null>) {
        super(
            toCalendarTaskDomainEventParams(
                CalendarTaskCheckedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
