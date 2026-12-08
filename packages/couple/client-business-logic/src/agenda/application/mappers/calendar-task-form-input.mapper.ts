import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import { CalendarEventVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { toViewerAudience } from '../../domain/models/viewer-audience';
import type { CalendarTaskFormInput } from '../schemas/calendar-task-form.zod';

// The form opened on a task to edit it (R19): « À partir du » shows anchorOn, moved by a catch-up (R18).
export const toCalendarTaskFormInput = (
    task: CalendarTaskResponse,
): CalendarTaskFormInput => ({
    title: task.title,
    audience: toViewerAudience(task.audience, task.isOwner),
    isPrivate: task.visibility === CalendarEventVisibilityEnum.PRIVATE,
    intervalDays: String(task.intervalDays),
    startsOn: task.anchorOn,
    endsOn: task.endsOn ?? '',
    hasReminder: task.reminderAt !== null,
    reminderAt: task.reminderAt ?? '',
});
