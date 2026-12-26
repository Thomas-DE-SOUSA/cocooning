import { presentVisibleWeek } from '../../presenters/visible-week.presenter';
import type { AgendaWeek } from '../../view-models/agenda-month.view-model';
import { AgendaGridDayCell } from './agenda-grid-day';
import { AgendaWeekBar } from './agenda-week-bar';
import { AgendaWeekMoreTag } from './agenda-week-more';

type Props = {
    readonly week: AgendaWeek;
    readonly laneCount: number;
    readonly selectedDay: string;
    readonly onPickDay: (day: string) => void;
};

// A week of the grid: seven days to tap, and over them, under the day numbers, the bars of its events that fit and
// « +N » where a day holds more (decision 0084). The bars let the taps through to the days.
export function AgendaWeekRow({
    week,
    laneCount,
    selectedDay,
    onPickDay,
}: Props) {
    const visible = presentVisibleWeek(week.events, laneCount);
    return (
        <div className="relative grid min-h-0 flex-1 grid-cols-7 overflow-hidden border-t border-border pt-0.5">
            {week.days.map((day) => (
                <AgendaGridDayCell
                    key={day.day}
                    day={day}
                    isSelected={day.isInMonth && day.day === selectedDay}
                    onPick={onPickDay}
                />
            ))}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-7 bottom-0"
            >
                {visible.events.map((event) => (
                    <AgendaWeekBar
                        key={event.calendarEventId}
                        event={event}
                    />
                ))}
                {visible.more.map((more) => (
                    <AgendaWeekMoreTag
                        key={more.column}
                        more={more}
                    />
                ))}
            </div>
        </div>
    );
}
