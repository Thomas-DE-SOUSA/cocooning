import type {
    CalendarEventAudience,
    CalendarEventVisibility,
} from '@cocooning/couple-shared-kernel/enums';
import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type CalendarTaskEventParams,
    toCalendarTaskDomainEventParams,
} from './calendar-task-event-params';

// The app, not a partner, reminds a task (R21): the nil UUID stands for it in the event context.
export const CALENDAR_TASK_REMINDER_USER_ID =
    '00000000-0000-0000-0000-000000000000';

export type CalendarTaskReminderDueData = {
    readonly ownerId: string;
    readonly audience: CalendarEventAudience;
    readonly visibility: CalendarEventVisibility;
    // Decision 0075: the reminder shows the title, the only event of a task that carries it; never logged (core.md rule 33).
    readonly title: string;
};

// R21: who does the task is told at its hour; the messaging relay turns it into a CALENDAR_TASK_REMINDER push.
export class CalendarTaskReminderDueEvent extends DomainEventBase<CalendarTaskReminderDueData> {
    static readonly EVENT_NAME = 'agenda.calendar-task.reminder-due' as const;

    constructor(params: CalendarTaskEventParams<CalendarTaskReminderDueData>) {
        super(
            toCalendarTaskDomainEventParams(
                CalendarTaskReminderDueEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
