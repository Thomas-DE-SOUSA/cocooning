import type {
    CreateCalendarTaskRequest,
    EditCalendarTaskRequest,
} from '@cocooning/couple-contract/agenda';
import { CalendarEventVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { toEventAudience } from '../../domain/models/viewer-audience';
import type { CalendarTaskForm } from '../schemas/calendar-task-form.zod';

const AUTHOR = true;

// R15, R19, R20: the whole form, who does it relative to the author; « rien que pour moi » is the visibility.
// The other partner only sees a shared task, so their form sends it shared and the visibility never changes (R20).
export const toEditCalendarTaskRequest = (
    form: CalendarTaskForm,
    isOwner: boolean,
): EditCalendarTaskRequest => ({
    title: form.title,
    audience: toEventAudience(form.audience, isOwner),
    visibility: form.isPrivate
        ? CalendarEventVisibilityEnum.PRIVATE
        : CalendarEventVisibilityEnum.SHARED,
    intervalDays: form.intervalDays,
    anchorOn: form.startsOn,
    endsOn: form.endsOn,
    reminderAt: form.reminderAt,
});

// R15: the partner who creates the task is its author.
export const toCreateCalendarTaskRequest = (
    form: CalendarTaskForm,
): CreateCalendarTaskRequest => toEditCalendarTaskRequest(form, AUTHOR);
