import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { resolveAgendaHref } from '../presenters/agenda-href.presenter';
import { presentArrivalDay } from '../presenters/month-grid.presenter';
import type { AgendaCalendarScreen } from '../view-models/agenda-screen.view-model';

// Decision 0084: a day of the grid is chosen in the browser, its address kept in step without the server; a month goes
// through the server. Until it answers, the screen already shows the month it goes to, and the day it arrives on when
// that day was read with the months around.
export function useAgendaScreen(screen: AgendaCalendarScreen) {
    const router = useRouter();
    const [isNavigating, startNavigation] = useTransition();
    const [selectedDay, setSelectedDay] = useState(screen.initialDay);
    const [shownMonth, setShownMonth] = useState(screen.calendar.month);
    const [isDayOpen, setIsDayOpen] = useState(false);
    const { today, month } = screen.calendar;
    const keepDay = (day: string) => {
        setSelectedDay(day);
        window.history.replaceState(
            null,
            '',
            resolveAgendaHref({ day, month }),
        );
    };
    return {
        selectedDay,
        shownMonth,
        isNavigating,
        isDayOpen,
        keepDay,
        showMonth: (shown: string, chosen: string | null) => {
            const day = chosen ?? presentArrivalDay(shown, today);
            setShownMonth(shown);
            if (Object.hasOwn(screen.days, day)) setSelectedDay(day);
            startNavigation(() =>
                router.push(resolveAgendaHref({ day, month: shown }), {
                    scroll: false,
                }),
            );
        },
        openDay: (day: string) => {
            keepDay(day);
            setIsDayOpen(true);
        },
        openChosenDay: () => setIsDayOpen(true),
        closeDay: () => setIsDayOpen(false),
    };
}
