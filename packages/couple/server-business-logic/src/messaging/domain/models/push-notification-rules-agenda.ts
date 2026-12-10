import {
    CalendarEventVisibilityEnum,
    NotificationCategoryEnum,
    type PushNotificationKind,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    CalendarEventCreatedEvent,
    CalendarEventDeletedEvent,
    CalendarEventEditedEvent,
    CalendarEventSharedEvent,
    CalendarTaskCheckedEvent,
    CalendarTaskCreatedEvent,
    CalendarTaskDeletedEvent,
    CalendarTaskEditedEvent,
    CalendarTaskReminderDueEvent,
} from '../../../agenda/domain/events';
import { agendaPathOf, dayOf } from './notification-paths';
import { createdWith } from './push-notification-conditions';
import {
    calendarEventAdded,
    calendarEventNoticeOf,
    thingNoticeOf,
} from './push-notification-notices';
import { calendarTaskReminderOf } from './push-notification-reminder';
import {
    type NotificationRule,
    ringing,
    toPartner,
} from './push-notification-rules';

// R13: a private event or task tells nobody, whatever its gesture.
const shared = createdWith(CalendarEventVisibilityEnum.SHARED);

const toPartnerIfShared = (kind: PushNotificationKind): NotificationRule =>
    toPartner(calendarEventNoticeOf(kind), shared);

// R17: a task opens the agenda on the day its event names.
const taskRule = (kind: PushNotificationKind): NotificationRule =>
    toPartner(
        thingNoticeOf(kind, NotificationCategoryEnum.AGENDA, ({ data }) =>
            agendaPathOf(dayOf(data)),
        ),
        shared,
    );

// R12 of messaging, R10 and R21 of agenda (decision 0081).
export const AGENDA_RULES: ReadonlyArray<[string, NotificationRule]> = [
    [CalendarTaskReminderDueEvent.EVENT_NAME, ringing(calendarTaskReminderOf)],
    [
        CalendarEventCreatedEvent.EVENT_NAME,
        toPartner(calendarEventAdded, shared),
    ],
    [CalendarEventSharedEvent.EVENT_NAME, toPartner(calendarEventAdded)],
    [
        CalendarEventEditedEvent.EVENT_NAME,
        toPartnerIfShared(PushNotificationKindEnum.CALENDAR_EVENT_EDITED),
    ],
    [
        CalendarEventDeletedEvent.EVENT_NAME,
        toPartnerIfShared(PushNotificationKindEnum.CALENDAR_EVENT_DELETED),
    ],
    [
        CalendarTaskCreatedEvent.EVENT_NAME,
        taskRule(PushNotificationKindEnum.CALENDAR_TASK_ADDED),
    ],
    [
        CalendarTaskEditedEvent.EVENT_NAME,
        taskRule(PushNotificationKindEnum.CALENDAR_TASK_EDITED),
    ],
    [
        CalendarTaskDeletedEvent.EVENT_NAME,
        taskRule(PushNotificationKindEnum.CALENDAR_TASK_DELETED),
    ],
    [
        CalendarTaskCheckedEvent.EVENT_NAME,
        taskRule(PushNotificationKindEnum.CALENDAR_TASK_CHECKED),
    ],
];
