import type { ViewerAudience } from '@cocooning/couple-client-business-logic/agenda';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import type { AgendaMonths } from './agenda-month.view-model';
import type { AgendaDayTasks } from './agenda-task.view-model';
import type { CalendarEventMoment } from './calendar-event-moment.view-model';
import type { CalendarLabelItem } from './calendar-label.view-model';
import type { AudiencePill, EventTint } from './event-tint.view-model';

export type DayMark = {
    readonly calendarEventId: string;
    readonly tint: EventTint;
    readonly isPrivate: boolean;
};

export type DayMarks = Readonly<Record<string, readonly DayMark[]>>;

export const EventSpanKindEnum = {
    UNTIL: 'UNTIL',
    SINCE: 'SINCE',
} as const;

export type EventSpan = {
    readonly kind: (typeof EventSpanKindEnum)[keyof typeof EventSpanKindEnum];
    readonly day: string;
};

export type AgendaDayItem = {
    readonly calendarEventId: string;
    readonly title: string;
    readonly description: string | null;
    readonly startsAt: string | null;
    readonly endsAt: string | null;
    readonly span: EventSpan | null;
    readonly moment: CalendarEventMoment;
    readonly isOwner: boolean;
    readonly isPrivate: boolean;
    readonly audience: ViewerAudience;
    readonly labelId: string | null;
    readonly labelName: string | null;
    readonly tint: EventTint;
    readonly pill: AudiencePill;
};

export type AgendaCalendarViewModel = {
    readonly today: string;
    readonly month: string;
    readonly firstYear: number;
    readonly lastYear: number;
    readonly months: AgendaMonths;
    readonly marks: DayMarks;
    readonly taskDays: readonly string[];
};

export type AgendaDayViewModel = {
    readonly label: string;
    readonly isToday: boolean;
    readonly items: readonly AgendaDayItem[];
    readonly tasks: AgendaDayTasks;
};

// Every day of the visible grid, and the chosen day when it lies outside: a tap shows one without the server.
export type AgendaDays = Readonly<Record<string, AgendaDayViewModel>>;

export const AgendaStepEnum = {
    CALENDAR: 'CALENDAR',
    UNAVAILABLE: 'UNAVAILABLE',
} as const;

export type AgendaScreenViewModel =
    | {
          readonly step: typeof AgendaStepEnum.CALENDAR;
          readonly initialDay: string;
          readonly calendar: AgendaCalendarViewModel;
          readonly days: AgendaDays;
          readonly labels: readonly CalendarLabelItem[];
          readonly tasks: readonly CalendarTaskResponse[];
      }
    | {
          readonly step: typeof AgendaStepEnum.UNAVAILABLE;
          readonly error: ApiError;
      };

export type AgendaCalendarScreen = Extract<
    AgendaScreenViewModel,
    { readonly step: typeof AgendaStepEnum.CALENDAR }
>;

export type AgendaPage =
    | { readonly redirectTo: string; readonly viewModel: null }
    | { readonly redirectTo: null; readonly viewModel: AgendaScreenViewModel };
