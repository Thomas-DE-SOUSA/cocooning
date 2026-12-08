import type { DayTask } from '@cocooning/couple-client-business-logic/agenda';
import type { AudiencePill } from './event-tint.view-model';

// « Prévue hier », or « Prévue lundi » with the weekday of the day it fell (R18).
export type AgendaTaskLateness = {
    readonly isYesterday: boolean;
    readonly weekday: string;
};

// A row of « À faire » (R16 to R18): who does it as a pill like an event (R11), its lateness, and whether its box can
// be touched; completion.doneAt is written « 8:12 ».
export type AgendaTaskItem = Omit<DayTask, 'late'> & {
    readonly pill: AudiencePill;
    readonly late: AgendaTaskLateness | null;
    readonly isCheckable: boolean;
};

export type AgendaDayTasks = {
    readonly items: readonly AgendaTaskItem[];
    readonly doneCount: number;
    readonly totalCount: number;
};

// « Médicament du chat, faite quand ? » (R18): the day it fell, today, and where today moves the next one.
export type CalendarTaskCatchUpViewModel = {
    readonly calendarTaskId: string;
    readonly title: string;
    readonly scheduledOn: string;
    readonly today: string;
    readonly isYesterday: boolean;
    readonly lateDay: string;
    readonly scheduledDay: string;
    readonly nextDayAfterToday: string | null;
};
