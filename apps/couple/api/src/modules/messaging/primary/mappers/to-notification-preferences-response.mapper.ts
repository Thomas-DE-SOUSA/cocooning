import type { NotificationPreferencesResponse } from '@cocooning/couple-contract/messaging';
import type { NotificationPreferencesView } from '@cocooning/couple-server-business-logic/messaging';

export const toNotificationPreferencesResponse = (
    view: NotificationPreferencesView,
): NotificationPreferencesResponse => ({
    items: view.items.map(({ category, enabled }) => ({ category, enabled })),
});
