import { useState } from 'react';
import { yearOf } from '../presenters/calendar-day.presenter';

// The sheet of the twelve months (decision 0084): it opens on the year of the month shown, ‹ › change the year.
export function useMonthPicker(month: string) {
    const [isOpen, setIsOpen] = useState(false);
    const [year, setYear] = useState(() => yearOf(month));
    return {
        isOpen,
        year,
        open: () => {
            setYear(yearOf(month));
            setIsOpen(true);
        },
        close: () => setIsOpen(false),
        changeYear: (by: number) => setYear((shown) => shown + by),
    };
}
