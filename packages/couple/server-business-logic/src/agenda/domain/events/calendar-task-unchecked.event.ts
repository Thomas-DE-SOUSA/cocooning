import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarTaskEventParams,
    toCalendarTaskDomainEventParams,
} from './calendar-task-event-params';

export class CalendarTaskUncheckedEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'agenda.calendar-task.unchecked' as const;

    constructor(params: CalendarTaskEventParams<null>) {
        super(
            toCalendarTaskDomainEventParams(
                CalendarTaskUncheckedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
