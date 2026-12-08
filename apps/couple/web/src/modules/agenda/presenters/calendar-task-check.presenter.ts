import { presentCatchUp } from '@cocooning/couple-client-business-logic/agenda';
import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import type {
    AgendaTaskItem,
    CalendarTaskCatchUpViewModel,
} from '../view-models/agenda-task.view-model';
import {
    type CalendarTaskToggle,
    CalendarTaskToggleEnum,
} from '../view-models/calendar-task-command.view-model';
import { presentWeekday, presentWeekdayAndDay } from './day-label.presenter';

// R17: a checked box unchecks; R18: an earlier day asks « faite quand ? », today is checked at once.
export const resolveCalendarTaskToggle = (
    item: AgendaTaskItem,
    today: string,
): CalendarTaskToggle => {
    if (item.completion !== null) return CalendarTaskToggleEnum.UNCHECK;
    return item.scheduledOn < today
        ? CalendarTaskToggleEnum.ASK_WHEN
        : CalendarTaskToggleEnum.CHECK;
};

// R18: « Hier, lundi 7 » or « Aujourd'hui », and the day the next one moves to when it is done today.
export function presentCalendarTaskCatchUp(
    task: CalendarTaskResponse,
    scheduledOn: string,
    today: string,
): CalendarTaskCatchUpViewModel {
    const catchUp = presentCatchUp(task, scheduledOn, today);
    const { nextOn } = catchUp.onToday;
    return {
        calendarTaskId: task.calendarTaskId,
        title: task.title,
        scheduledOn,
        today,
        isYesterday: catchUp.isYesterday,
        lateDay: presentWeekday(scheduledOn),
        scheduledDay: presentWeekdayAndDay(scheduledOn),
        nextDayAfterToday:
            nextOn === null ? null : presentWeekdayAndDay(nextOn),
    };
}
