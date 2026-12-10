import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarTaskEventParams,
    type CalendarTaskFactData,
    toCalendarTaskDomainEventParams,
} from './calendar-task-event-params';

export class CalendarTaskEditedEvent extends DomainEventBase<CalendarTaskFactData> {
    static readonly EVENT_NAME = 'agenda.calendar-task.edited' as const;

    constructor(params: CalendarTaskEventParams<CalendarTaskFactData>) {
        super(
            toCalendarTaskDomainEventParams(
                CalendarTaskEditedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
