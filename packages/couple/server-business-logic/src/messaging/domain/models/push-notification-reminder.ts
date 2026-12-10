import {
    CalendarEventAudienceEnum,
    CalendarEventVisibilityEnum,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { OutboxEvent } from './outbox-event';
import type { PushNotification } from './push-notification';

type Reminder = {
    readonly ownerId: string;
    readonly audience: string;
    readonly visibility: string;
    readonly title: string;
};

const AUDIENCES: readonly string[] = Object.values(CalendarEventAudienceEnum);

const isText = (data: object, key: string): boolean =>
    key in data && typeof (data as Record<string, unknown>)[key] === 'string';

// Unreadable data notifies nobody, it never blocks the relay.
const isReminder = (data: unknown): data is Reminder =>
    typeof data === 'object' &&
    data !== null &&
    ['ownerId', 'audience', 'visibility', 'title'].every((key) =>
        isText(data, key),
    ) &&
    AUDIENCES.includes((data as Reminder).audience);

// Who does the task, relative to its author (R11, R20 of agenda): a private task is its author's alone.
const recipientsOf = ({
    ownerId,
    audience,
    visibility,
}: Reminder): Pick<PushNotification, 'excludedPartnerId' | 'recipientId'> => {
    if (
        visibility === CalendarEventVisibilityEnum.PRIVATE ||
        audience === CalendarEventAudienceEnum.OWNER
    ) {
        return { excludedPartnerId: null, recipientId: ownerId };
    }
    if (audience === CalendarEventAudienceEnum.PARTNER) {
        return { excludedPartnerId: ownerId, recipientId: null };
    }
    return { excludedPartnerId: null, recipientId: null };
};

// R21 of agenda: the reminder rings whoever does the task, both for « Nous deux », with its title (decision 0075);
// no gesture of the other, it belongs to no category (R18) and opens the agenda.
export const calendarTaskReminderOf = (
    event: OutboxEvent,
): PushNotification | null => {
    if (!isReminder(event.data)) return null;
    return {
        coupleId: event.coupleId,
        kind: PushNotificationKindEnum.CALENDAR_TASK_REMINDER,
        category: null,
        ...recipientsOf(event.data),
        title: event.data.title,
        detail: null,
        path: WebRouterEnum.AGENDA,
    };
};
