// R12, R18 of messaging: the six categories of what the other partner does in common, each switched off one by one in
// « Nous »; the photo prompt and the reminder of a task belong to none (decision 0081).
export const NotificationCategoryEnum = {
    MESSAGES: 'MESSAGES',
    AGENDA: 'AGENDA',
    WISHLIST: 'WISHLIST',
    OUTINGS: 'OUTINGS',
    GROCERIES: 'GROCERIES',
    NOTES: 'NOTES',
} as const;

export type NotificationCategory =
    (typeof NotificationCategoryEnum)[keyof typeof NotificationCategoryEnum];
