// What a push notification says, and nothing else: the PWA turns the kind into its French sentence (R10, core.md rule 33);
// a task reminder alone also carries the title of the task (R21 of agenda, decision 0075).
export const PushNotificationKindEnum = {
    MESSAGE_RECEIVED: 'MESSAGE_RECEIVED',
    PHOTO_PROMPT_ISSUED: 'PHOTO_PROMPT_ISSUED',
    CALENDAR_EVENT_ADDED: 'CALENDAR_EVENT_ADDED',
    NOTE_SHARED: 'NOTE_SHARED',
    WISH_SET_ASIDE: 'WISH_SET_ASIDE',
    WISH_AVAILABLE_AGAIN: 'WISH_AVAILABLE_AGAIN',
    WISH_WITHDRAWN: 'WISH_WITHDRAWN',
    CALENDAR_TASK_REMINDER: 'CALENDAR_TASK_REMINDER',
} as const;

export type PushNotificationKind =
    (typeof PushNotificationKindEnum)[keyof typeof PushNotificationKindEnum];
