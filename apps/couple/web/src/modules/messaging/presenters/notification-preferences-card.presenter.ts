import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { NotificationPreferencesResponse } from '@cocooning/couple-contract/messaging';
import type { Result } from '@cocooning/shared-kernel/utils';
import { NOTIFICATION_CATEGORY_EMOJIS } from '../data/notification-category-emojis';
import {
    type NotificationPreferencesCardViewModel,
    NotificationPreferencesCardStepEnum,
} from '../view-models/notification-preferences.view-model';

// R18: the rows keep the order of the API, the order of « Nous »; a refused reading only empties this card.
export const presentNotificationPreferencesCard = (
    preferences: Result<NotificationPreferencesResponse, ApiError>,
): NotificationPreferencesCardViewModel =>
    preferences.success
        ? {
              step: NotificationPreferencesCardStepEnum.LIST,
              rows: preferences.value.items.map(({ category, enabled }) => ({
                  category,
                  emoji: NOTIFICATION_CATEGORY_EMOJIS[category],
                  enabled,
              })),
          }
        : {
              step: NotificationPreferencesCardStepEnum.UNAVAILABLE,
              error: preferences.error,
          };
