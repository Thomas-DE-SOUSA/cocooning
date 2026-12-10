'use client';

import type { NotificationPreferencesCardViewModel } from '../../view-models/notification-preferences.view-model';
import { NotificationPreferencesContainer } from './notification-preferences.container';
import { PushNotificationsContainer } from './push-notifications.container';
import { UrgentAlertContainer } from './urgent-alert.container';

// Decision 0082: one card « Notifications » in "Nous": this phone (R11), what the other's common gestures notify me
// of (R18), then the button Urgence below a divider (R19).
export function NotificationsCardContainer({
    preferences,
}: {
    readonly preferences: NotificationPreferencesCardViewModel;
}) {
    return (
        <>
            <PushNotificationsContainer />
            <NotificationPreferencesContainer viewModel={preferences} />
            <hr className="border-border" />
            <UrgentAlertContainer />
        </>
    );
}
