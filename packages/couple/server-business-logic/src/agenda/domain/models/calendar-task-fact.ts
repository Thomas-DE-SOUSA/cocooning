import type { CalendarTaskFactData } from '../events/calendar-task-event-params';
import type { CalendarTaskProps } from './calendar-task.aggregate.type';

// Decision 0081: what an event of the task tells the other partner, the day it opens on the agenda.
export const calendarTaskFactOf = (
    { visibility, details }: CalendarTaskProps,
    day: string,
): CalendarTaskFactData => ({ visibility, title: details.title.value, day });
