import { nextOccurrences } from '@cocooning/couple-client-business-logic/agenda';
import {
    CALENDAR_TASK_INTERVAL_MAX_DAYS,
    CALENDAR_TASK_INTERVAL_MIN_DAYS,
} from '@cocooning/couple-shared-kernel/limits';
import { isCalendarDay } from '@cocooning/shared-kernel/utils';
import { addDays, monthOf } from './calendar-day.presenter';
import {
    presentWeekdayAndDate,
    presentWeekdayAndDay,
} from './day-label.presenter';

const NEXT_OCCURRENCES_COUNT = 3;

export type TaskScheduleFields = {
    readonly intervalDays: string;
    readonly startsOn: string;
    readonly endsOn: string;
};

const isInterval = (interval: number): boolean =>
    Number.isInteger(interval) &&
    interval >= CALENDAR_TASK_INTERVAL_MIN_DAYS &&
    interval <= CALENDAR_TASK_INTERVAL_MAX_DAYS;

const isReadable = ({ startsOn, endsOn }: TaskScheduleFields): boolean =>
    isCalendarDay(startsOn) &&
    (endsOn === '' || (isCalendarDay(endsOn) && startsOn <= endsOn));

// The month is written once a month ends: « jeudi 10, samedi 12, lundi 14 décembre ».
const writeDays = (days: readonly string[]): string =>
    days
        .map((day, index) => {
            const next = days[index + 1];
            return next === undefined || monthOf(next) !== monthOf(day)
                ? presentWeekdayAndDate(day)
                : presentWeekdayAndDay(day);
        })
        .join(', ');

// R15, « Prochaines fois » under the sheet: the next three occurrences after today, null while the fields are unreadable
// or once the series is over.
export function presentNextOccurrences(
    fields: TaskScheduleFields,
    today: string,
): string | null {
    const intervalDays = Number(fields.intervalDays);
    if (!isInterval(intervalDays) || !isReadable(fields)) return null;
    const days = nextOccurrences(
        {
            intervalDays,
            anchorOn: fields.startsOn,
            endsOn: fields.endsOn === '' ? null : fields.endsOn,
        },
        addDays(today, 1),
        NEXT_OCCURRENCES_COUNT,
    );
    return days.length === 0 ? null : writeDays(days);
}
