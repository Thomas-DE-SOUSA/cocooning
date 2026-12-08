import type {
    CalendarTaskListResponse,
    CalendarTaskResponse,
} from '@cocooning/couple-contract/agenda';
import {
    CalendarEventAudienceEnum,
    CalendarEventVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';

export const A_TASK_OWNER_ID = '01936b2e-7c4a-7000-8000-0000000000a1';
export const A_TASK_PARTNER_ID = '01936b2e-7c4a-7000-8000-0000000000a2';

// The example of R18: every 3 days from Monday 2026-12-07, for both of us, reminded at 8:00.
export const A_CALENDAR_TASK: CalendarTaskResponse = {
    calendarTaskId: '01936b2e-7c4a-7000-8000-0000000000c1',
    ownerId: A_TASK_OWNER_ID,
    isOwner: true,
    title: 'Médicament du chat',
    audience: CalendarEventAudienceEnum.BOTH,
    visibility: CalendarEventVisibilityEnum.SHARED,
    intervalDays: 3,
    anchorOn: '2026-12-07',
    endsOn: null,
    reminderAt: '08:00',
    completions: [],
    updatedAt: '2026-12-06T18:00:00.000Z',
};

// Every other day from Monday 2026-12-07, for me alone and kept for me, without reminder.
export const A_PRIVATE_CALENDAR_TASK: CalendarTaskResponse = {
    ...A_CALENDAR_TASK,
    calendarTaskId: '01936b2e-7c4a-7000-8000-0000000000c2',
    title: 'Crème',
    audience: CalendarEventAudienceEnum.OWNER,
    visibility: CalendarEventVisibilityEnum.PRIVATE,
    intervalDays: 2,
    reminderAt: null,
};

export const A_CALENDAR_TASK_LIST: CalendarTaskListResponse = {
    items: [A_CALENDAR_TASK, A_PRIVATE_CALENDAR_TASK],
};
