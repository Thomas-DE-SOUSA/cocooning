import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarTaskEventParams,
    type CalendarTaskFactData,
    toCalendarTaskDomainEventParams,
} from './calendar-task-event-params';

export type CalendarTaskCreatedData = CalendarTaskFactData & {
    readonly ownerId: string;
};

export class CalendarTaskCreatedEvent extends DomainEventBase<CalendarTaskCreatedData> {
    static readonly EVENT_NAME = 'agenda.calendar-task.created' as const;

    constructor(params: CalendarTaskEventParams<CalendarTaskCreatedData>) {
        super(
            toCalendarTaskDomainEventParams(
                CalendarTaskCreatedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
