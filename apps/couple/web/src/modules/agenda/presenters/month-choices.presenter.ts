import type { AgendaMonthChoice } from '../view-models/agenda-month.view-model';
import { monthOf, monthsOfYear } from './calendar-day.presenter';
import { presentMonthName } from './day-label.presenter';

// The twelve months of a year in the sheet that replaces the lists of months and years (decision 0084).
export const presentMonthChoices = (
    year: number,
    shownMonth: string,
    today: string,
): AgendaMonthChoice[] =>
    monthsOfYear(year).map((month) => ({
        month,
        name: presentMonthName(month),
        isShown: month === shownMonth,
        isCurrent: month === monthOf(today),
    }));
