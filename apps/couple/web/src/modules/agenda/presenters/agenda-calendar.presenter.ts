import { presentTaskDays } from '@cocooning/couple-client-business-logic/agenda';
import type {
    CalendarEventListResponse,
    CalendarLabelListResponse,
    CalendarTaskListResponse,
} from '@cocooning/couple-contract/agenda';
import type { CoupleResponse } from '@cocooning/couple-contract/pairing';
import type { AgendaQuery } from '../view-models/agenda-query.view-model';
import {
    type AgendaCalendarScreen,
    AgendaStepEnum,
} from '../view-models/agenda-screen.view-model';
import { presentAgendaDays } from './agenda-days.presenter';
import { presentAgendaMonths } from './agenda-month.presenter';
import {
    AGENDA_FIRST_YEAR,
    presentAgendaLastYear,
} from './agenda-query.presenter';
import {
    indexCalendarLabels,
    presentCalendarLabels,
} from './calendar-labels.presenter';
import { presentDayMarks } from './day-marks.presenter';
import {
    presentAgendaRanges,
    presentMonthGridRange,
    presentRangeDays,
} from './month-grid.presenter';
import { presentTaskViewerId } from './task-viewer.presenter';

export type AgendaCalendarInput = {
    readonly events: CalendarEventListResponse;
    readonly labels: CalendarLabelListResponse;
    readonly tasks: CalendarTaskListResponse;
    readonly partners: CoupleResponse['partners'];
    readonly query: AgendaQuery;
    readonly today: string;
};

// The grid of the month, its dots and task rings, every day of the three months read with its events and « À faire »,
// and the labels of the couple (R13, R16).
export function presentAgendaCalendar({
    events,
    labels,
    tasks,
    partners,
    query,
    today,
}: AgendaCalendarInput): AgendaCalendarScreen {
    const labelItems = presentCalendarLabels(labels);
    const index = indexCalendarLabels(labelItems);
    const grid = presentMonthGridRange(query.month);
    const taskReader = {
        tasks: tasks.items,
        viewerId: presentTaskViewerId(tasks.items, partners),
        today,
    };
    const ranges = presentAgendaRanges(query);
    const years = {
        firstYear: AGENDA_FIRST_YEAR,
        lastYear: presentAgendaLastYear(today),
    };
    const readDays = presentRangeDays({
        from: ranges.previous.from,
        to: ranges.next.to,
    });
    return {
        step: AgendaStepEnum.CALENDAR,
        initialDay: query.day,
        calendar: {
            today,
            month: query.month,
            ...years,
            months: presentAgendaMonths(query.month, years, {
                events: events.items,
                tasks: tasks.items,
                labels: index,
                today,
            }),
            marks: presentDayMarks(events.items, index, grid),
            taskDays: presentTaskDays(tasks.items, grid.from, grid.to),
        },
        days: presentAgendaDays({
            events: events.items,
            days: ranges.day === null ? readDays : [...readDays, query.day],
            today,
            labels: index,
            tasks: taskReader,
        }),
        labels: labelItems,
        tasks: tasks.items,
    };
}
