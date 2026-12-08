import type { CalendarEventVisibility } from '@cocooning/couple-shared-kernel/enums';
import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarTaskEventParams,
    toCalendarTaskDomainEventParams,
} from './calendar-task-event-params';

export type CalendarTaskCreatedData = {
    readonly ownerId: string;
    readonly visibility: CalendarEventVisibility;
};

// R21: creating a task notifies nobody; no event of a task carries its title or its days (core.md rule 33).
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
