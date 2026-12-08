import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import { CALENDAR_EVENT_TITLE_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { AgendaException } from '../exceptions/agenda.exception';

type CalendarTaskTitleProps = {
    readonly value: string;
};

export class CalendarTaskTitle extends ValueObject<CalendarTaskTitleProps> {
    private constructor(props: CalendarTaskTitleProps) {
        super(props);
        Object.freeze(this);
    }

    // R15, decision 0076: trimmed, never empty, at most the signs of an event's title.
    static create(raw: string): CalendarTaskTitle {
        const value = raw.trim();
        if (
            value.length === 0 ||
            value.length > CALENDAR_EVENT_TITLE_MAX_LENGTH
        ) {
            throw new AgendaException({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_TITLE_INVALID,
                message: 'Invalid calendar task title',
                context: { min: 1, max: CALENDAR_EVENT_TITLE_MAX_LENGTH },
            });
        }
        return new CalendarTaskTitle({ value });
    }

    static from(value: string): CalendarTaskTitle {
        return new CalendarTaskTitle({ value });
    }

    get value(): string {
        return this.props.value;
    }
}
