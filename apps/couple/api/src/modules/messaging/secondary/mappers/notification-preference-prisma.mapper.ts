import type { NotificationPreference as NotificationPreferenceRow } from '@cocooning/couple-prisma/client';
import type { NotificationPreference } from '@cocooning/couple-server-business-logic/messaging';
import { NotificationCategoryEnum } from '@cocooning/couple-shared-kernel/enums';
import { parseEnum } from '@cocooning/shared-kernel/utils';

// A row of messaging_notification_preference; the query reads only known categories, parseEnum guards the type.
export const toNotificationPreference = (
    row: NotificationPreferenceRow,
): NotificationPreference => ({
    coupleId: row.coupleId,
    partnerId: row.userId,
    category: parseEnum(
        row.category,
        NotificationCategoryEnum,
        'notification category',
    ),
    enabled: row.enabled,
});
