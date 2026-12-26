import {
    addMonths,
    monthOf,
    monthsBetween,
} from '../presenters/calendar-day.presenter';
import type { AgendaCalendarScreen } from '../view-models/agenda-screen.view-model';
import { useAgendaScreen } from './use-agenda-screen';
import { useMonthSwipe } from './use-month-swipe';

// Decision 0084: the month next door is reached by sliding the grid, a swipe or a tap; a month further away, from the
// sheet of the months or « Aujourd'hui », is read straight away.
export function useAgendaMonthNavigation(screen: AgendaCalendarScreen) {
    const agenda = useAgendaScreen(screen);
    const { month, months, today } = screen.calendar;
    const swipe = useMonthSwipe({
        isLocked: agenda.isNavigating,
        hasPrevious: months.previous !== null,
        hasNext: months.next !== null,
        onArrive: (step, day) => agenda.showMonth(addMonths(month, step), day),
    });
    const goTo = (shown: string, day: string | null) => {
        const step = monthsBetween(month, shown);
        if (step === 0) {
            if (day !== null) agenda.keepDay(day);
            return;
        }
        if (step === 1 || step === -1) {
            swipe.slide(step, day);
            return;
        }
        agenda.showMonth(shown, day);
    };
    return {
        ...agenda,
        swipe,
        goTo,
        showToday: () => goTo(monthOf(today), today),
        pickDay: (day: string) => {
            if (agenda.isNavigating || swipe.step !== 0) return;
            if (monthOf(day) === month) agenda.openDay(day);
            else goTo(monthOf(day), day);
        },
    };
}
