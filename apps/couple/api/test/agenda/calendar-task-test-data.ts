import {
    type CalendarTaskResponse,
    CalendarTaskResponseSchema,
} from '@cocooning/couple-contract/agenda';
import type { TestResponse } from '../shared/app/test-client';

export const UNKNOWN_CALENDAR_TASK_ID = '01936b2e-7c4a-7000-8000-0000000000fd';
// NOW of the agenda specs is Tuesday 24 November 2026, 11:00 in Paris.
export const MONDAY = '2026-11-23';
export const TUESDAY = '2026-11-24';
export const THURSDAY = '2026-11-26';

export type CalendarTaskBody = {
    readonly title: string;
    readonly audience: string;
    readonly visibility: string;
    readonly intervalDays: number;
    readonly anchorOn: string;
    readonly endsOn: string | null;
    readonly reminderAt: string | null;
};

// Every 3 days from Monday 23, for both, reminded at 8:00: the example of R18 moved to the clock of the specs.
export const MEDICINE: CalendarTaskBody = {
    title: 'Médicament du chat',
    audience: 'BOTH',
    visibility: 'SHARED',
    intervalDays: 3,
    anchorOn: MONDAY,
    endsOn: null,
    reminderAt: '08:00',
};

// R20: a task kept "rien que pour moi" is done by its author.
export const PRIVATE_CREAM: CalendarTaskBody = {
    ...MEDICINE,
    title: 'Crème',
    audience: 'OWNER',
    visibility: 'PRIVATE',
};

export const calendarTaskOf = (response: TestResponse): CalendarTaskResponse =>
    CalendarTaskResponseSchema.parse(response.body);
