import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarTaskEventParams,
    toCalendarTaskDomainEventParams,
} from './calendar-task-event-params';

export class CalendarTaskDeletedEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'agenda.calendar-task.deleted' as const;

    constructor(params: CalendarTaskEventParams<null>) {
        super(
            toCalendarTaskDomainEventParams(
                CalendarTaskDeletedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
