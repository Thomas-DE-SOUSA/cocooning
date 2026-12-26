import { presentWeekdays } from '../../presenters/day-label.presenter';

// The initials of the days above the grid, Monday first (decision 0084); each day of the grid says its own name.
export function AgendaWeekdayRow() {
    return (
        <div
            aria-hidden="true"
            className="grid grid-cols-7 px-1 pb-1"
        >
            {presentWeekdays().map((weekday) => (
                <span
                    key={weekday.name}
                    className="text-center text-[11px] font-semibold text-muted-foreground"
                >
                    {weekday.initial}
                </span>
            ))}
        </div>
    );
}
