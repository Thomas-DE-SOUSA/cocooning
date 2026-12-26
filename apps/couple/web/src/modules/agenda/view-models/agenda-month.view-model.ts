import type { EventTint } from './event-tint.view-model';

// A day of the month grid (decision 0084): its number, pale outside the month, and a ring when a task falls (R16).
export type AgendaGridDay = {
    readonly day: string;
    readonly dayOfMonth: number;
    readonly label: string;
    readonly isInMonth: boolean;
    readonly isToday: boolean;
    readonly hasTask: boolean;
    readonly eventCount: number;
};

// An event of a week as one bar: from its column (0 for Monday) over `span` days, on its lane. A bar that goes on
// before Monday or after Sunday has no rounded end there.
export type AgendaWeekEvent = {
    readonly calendarEventId: string;
    readonly title: string;
    readonly tint: EventTint;
    readonly isPrivate: boolean;
    readonly column: number;
    readonly span: number;
    readonly lane: number;
    readonly opensBefore: boolean;
    readonly runsAfter: boolean;
    readonly isInMonth: boolean;
};

export type AgendaWeek = {
    readonly days: readonly AgendaGridDay[];
    readonly events: readonly AgendaWeekEvent[];
};

export type AgendaMonth = {
    readonly month: string;
    readonly name: string;
    readonly year: number;
    readonly weeks: readonly AgendaWeek[];
};

// The month shown and the two a swipe reaches; none beyond the years of the agenda.
export type AgendaMonths = {
    readonly previous: AgendaMonth | null;
    readonly current: AgendaMonth;
    readonly next: AgendaMonth | null;
};

// « +N » on the last lane that fits under a day: N events of that day that do not show.
export type AgendaWeekMore = {
    readonly column: number;
    readonly lane: number;
    readonly count: number;
};

export type AgendaVisibleWeek = {
    readonly events: readonly AgendaWeekEvent[];
    readonly more: readonly AgendaWeekMore[];
};

// A month of the sheet of the twelve months: the one shown is filled, the month of today ringed.
export type AgendaMonthChoice = {
    readonly month: string;
    readonly name: string;
    readonly isShown: boolean;
    readonly isCurrent: boolean;
};

// A day of the week above the grid: its initial, and its name to tell the two « M » apart.
export type AgendaWeekday = {
    readonly name: string;
    readonly initial: string;
};
