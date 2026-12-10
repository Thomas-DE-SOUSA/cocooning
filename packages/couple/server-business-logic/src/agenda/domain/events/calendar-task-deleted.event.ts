import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarTaskEventParams,
    type CalendarTaskFactData,
    toCalendarTaskDomainEventParams,
} from './calendar-task-event-params';

export class CalendarTaskDeletedEvent extends DomainEventBase<CalendarTaskFactData> {
    static readonly EVENT_NAME = 'agenda.calendar-task.deleted' as const;

    constructor(params: CalendarTaskEventParams<CalendarTaskFactData>) {
        super(
            toCalendarTaskDomainEventParams(
                CalendarTaskDeletedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
