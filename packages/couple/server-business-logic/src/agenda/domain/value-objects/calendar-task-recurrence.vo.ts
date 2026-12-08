import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import {
    CALENDAR_TASK_INTERVAL_MAX_DAYS,
    CALENDAR_TASK_INTERVAL_MIN_DAYS,
} from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { isCalendarDay } from '@cocooning/shared-kernel/utils';
import { AgendaException } from '../exceptions/agenda.exception';

export type CalendarTaskRecurrenceProps = {
    readonly intervalDays: number;
    readonly anchorOn: string;
    readonly endsOn: string | null;
};

const isInterval = (value: number): boolean =>
    Number.isInteger(value) &&
    value >= CALENDAR_TASK_INTERVAL_MIN_DAYS &&
    value <= CALENDAR_TASK_INTERVAL_MAX_DAYS;

const areDays = ({ anchorOn, endsOn }: CalendarTaskRecurrenceProps): boolean =>
    isCalendarDay(anchorOn) &&
    (endsOn === null || (isCalendarDay(endsOn) && endsOn >= anchorOn));

// R15: every intervalDays days from anchorOn (« À partir du »), up to endsOn (« Jusqu'au ») included.
export class CalendarTaskRecurrence extends ValueObject<CalendarTaskRecurrenceProps> {
    private constructor(props: CalendarTaskRecurrenceProps) {
        super(props);
        Object.freeze(this);
    }

    static create(props: CalendarTaskRecurrenceProps): CalendarTaskRecurrence {
        if (!isInterval(props.intervalDays)) {
            throw new AgendaException({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_INTERVAL_INVALID,
                message: 'Invalid calendar task interval',
                context: {
                    min: CALENDAR_TASK_INTERVAL_MIN_DAYS,
                    max: CALENDAR_TASK_INTERVAL_MAX_DAYS,
                },
            });
        }
        if (!areDays(props)) {
            throw new AgendaException({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_DAYS_INVALID,
                message: 'Invalid calendar task days',
            });
        }
        return new CalendarTaskRecurrence({ ...props });
    }

    static from(props: CalendarTaskRecurrenceProps): CalendarTaskRecurrence {
        return new CalendarTaskRecurrence({ ...props });
    }

    // R18: a real catch-up restarts the series on that day; a series already over stays as it is.
    restartOn(day: string): CalendarTaskRecurrence {
        if (this.props.endsOn !== null && day > this.props.endsOn) return this;
        return new CalendarTaskRecurrence({ ...this.props, anchorOn: day });
    }

    get intervalDays(): number {
        return this.props.intervalDays;
    }

    get anchorOn(): string {
        return this.props.anchorOn;
    }

    get endsOn(): string | null {
        return this.props.endsOn;
    }
}
