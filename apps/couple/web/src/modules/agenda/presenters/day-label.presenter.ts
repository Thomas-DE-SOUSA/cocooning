import { I18N_CONFIG } from '@/i18n/config';
import type { AgendaWeekday } from '../view-models/agenda-month.view-model';
import { addDays, yearOf } from './calendar-day.presenter';

// A day YYYY-MM-DD read at UTC midnight and written in UTC: no time zone can move it (decision 0047).
const DAY_TIME_ZONE = 'UTC';

const formatOf = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(I18N_CONFIG.defaultLocale, {
        ...options,
        timeZone: DAY_TIME_ZONE,
    });

const LONG_DAY = formatOf({ weekday: 'long', day: 'numeric', month: 'long' });
const LONG_DAY_WITH_YEAR = formatOf({
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});
const SHORT_DAY = formatOf({ day: 'numeric', month: 'long' });
const SHORT_DAY_WITH_YEAR = formatOf({
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});
const WEEKDAY = formatOf({ weekday: 'long' });
const WEEKDAY_AND_DAY = formatOf({ weekday: 'long', day: 'numeric' });
const MONTH = formatOf({ month: 'long' });
const WEEKDAY_INITIAL = formatOf({ weekday: 'narrow' });
const A_MONDAY = '2026-11-30';

const atUtcMidnight = (day: string): number =>
    Date.parse(`${day}T00:00:00.000Z`);

const capitalize = (text: string): string =>
    text.charAt(0).toLocaleUpperCase(I18N_CONFIG.defaultLocale) + text.slice(1);

// "Mardi 24 novembre", with the year only when it is not the current one.
export const presentLongDay = (day: string, today: string): string =>
    capitalize(
        (yearOf(day) === yearOf(today) ? LONG_DAY : LONG_DAY_WITH_YEAR).format(
            atUtcMidnight(day),
        ),
    );

// "29 novembre", with the year only when it differs from the day it is read on.
export const presentShortDay = (day: string, readOn: string): string =>
    (yearOf(day) === yearOf(readOn) ? SHORT_DAY : SHORT_DAY_WITH_YEAR).format(
        atUtcMidnight(day),
    );

// "lundi", for « Prévue lundi » (R18).
export const presentWeekday = (day: string): string =>
    WEEKDAY.format(atUtcMidnight(day));

// "lundi 7", for « Hier, lundi 7 » and the next occurrences of a task (R15, R18).
export const presentWeekdayAndDay = (day: string): string =>
    WEEKDAY_AND_DAY.format(atUtcMidnight(day));

// "lundi 14 décembre".
export const presentWeekdayAndDate = (day: string): string =>
    LONG_DAY.format(atUtcMidnight(day));

// "Décembre", the title of a month of the grid (decision 0084).
export const presentMonthName = (month: string): string =>
    capitalize(MONTH.format(atUtcMidnight(`${month}-01`)));

// "L", "M", "M", "J", "V", "S", "D" above the grid: the weeks of the agenda start on Monday.
export const presentWeekdays = (): AgendaWeekday[] =>
    [0, 1, 2, 3, 4, 5, 6].map((offset) => {
        const day = atUtcMidnight(addDays(A_MONDAY, offset));
        return {
            name: WEEKDAY.format(day),
            initial: WEEKDAY_INITIAL.format(day),
        };
    });
