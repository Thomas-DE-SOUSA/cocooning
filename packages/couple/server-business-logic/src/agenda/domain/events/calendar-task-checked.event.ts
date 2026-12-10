import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarTaskEventParams,
    type CalendarTaskFactData,
    toCalendarTaskDomainEventParams,
} from './calendar-task-event-params';

// R17: the checked day, for the notification of the other partner (decision 0081).
export class CalendarTaskCheckedEvent extends DomainEventBase<CalendarTaskFactData> {
    static readonly EVENT_NAME = 'agenda.calendar-task.checked' as const;

    constructor(params: CalendarTaskEventParams<CalendarTaskFactData>) {
        super(
            toCalendarTaskDomainEventParams(
                CalendarTaskCheckedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
