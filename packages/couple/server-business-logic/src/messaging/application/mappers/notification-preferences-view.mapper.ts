import type { NotificationCategorySetting } from '../../domain/models/notification-preference';

export type NotificationPreferencesView = {
    readonly items: ReadonlyArray<NotificationCategorySetting>;
};

export const toNotificationPreferencesView = (
    items: ReadonlyArray<NotificationCategorySetting>,
): NotificationPreferencesView => ({ items });
