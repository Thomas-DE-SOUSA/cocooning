import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarTaskEventParams,
    type CalendarTaskFactData,
    toCalendarTaskDomainEventParams,
} from './calendar-task-event-params';

export class CalendarTaskUncheckedEvent extends DomainEventBase<CalendarTaskFactData> {
    static readonly EVENT_NAME = 'agenda.calendar-task.unchecked' as const;

    constructor(params: CalendarTaskEventParams<CalendarTaskFactData>) {
        super(
            toCalendarTaskDomainEventParams(
                CalendarTaskUncheckedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
