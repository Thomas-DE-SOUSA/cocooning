import {
    DEFAULT_LANE_COUNT,
    presentLaneCount,
} from '../../presenters/visible-week.presenter';
import type { AgendaMonth } from '../../view-models/agenda-month.view-model';
import { AgendaWeekRow } from './agenda-week-row';

type Props = {
    readonly month: AgendaMonth | null;
    readonly isShown: boolean;
    readonly gridHeight: number | null;
    readonly selectedDay: string;
    readonly onPickDay: (day: string) => void;
};

// One month of the strip, its weeks sharing the height of the grid; the lanes that fit are counted once the phone
// has laid it out, a default until then (decision 0084). No month beyond the years of the agenda: an empty panel.
export function AgendaMonthPanel({
    month,
    isShown,
    gridHeight,
    selectedDay,
    onPickDay,
}: Props) {
    if (month === null) return <div className="h-full w-1/3 shrink-0" />;
    const laneCount =
        gridHeight === null
            ? DEFAULT_LANE_COUNT
            : presentLaneCount(gridHeight / month.weeks.length);
    return (
        <div
            data-month={month.month}
            inert={!isShown}
            className="flex h-full w-1/3 shrink-0 flex-col px-1"
        >
            {month.weeks.map((week) => (
                <AgendaWeekRow
                    key={week.days[0]?.day}
                    week={week}
                    laneCount={laneCount}
                    selectedDay={selectedDay}
                    onPickDay={onPickDay}
                />
            ))}
        </div>
    );
}
