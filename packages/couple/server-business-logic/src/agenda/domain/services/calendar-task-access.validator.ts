import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import {
    type CalendarEventAudience,
    CalendarEventAudienceEnum,
    type CalendarEventVisibility,
    CalendarEventVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { AgendaException } from '../exceptions/agenda.exception';

export class CalendarTaskAccessValidator {
    // R20: a task kept "rien que pour moi" is done by its author only.
    static ensureAudienceFits(
        visibility: CalendarEventVisibility,
        audience: CalendarEventAudience,
    ): void {
        if (visibility === CalendarEventVisibilityEnum.SHARED) return;
        if (audience === CalendarEventAudienceEnum.OWNER) return;
        throw new AgendaException({
            code: AgendaExceptionCodeEnum.CALENDAR_TASK_AUDIENCE_INVALID,
            message: 'A private calendar task is for its author only',
        });
    }

    // R20, as R8 for an event: the other partner sees a shared task, never hides it from its author.
    static ensureVisibilityChangeAllowed(
        ownerId: string,
        userId: string,
        current: CalendarEventVisibility,
        wanted: CalendarEventVisibility,
    ): void {
        if (current === wanted || ownerId === userId) return;
        throw new AgendaException({
            code: AgendaExceptionCodeEnum.CALENDAR_TASK_RESERVED_TO_OWNER,
            message: 'Reserved to the author of the calendar task',
        });
    }
}
