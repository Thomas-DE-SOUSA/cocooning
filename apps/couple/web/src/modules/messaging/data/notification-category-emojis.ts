import {
    type NotificationCategory,
    NotificationCategoryEnum,
} from '@cocooning/couple-shared-kernel/enums';

// R18: the emoji in front of each category of the card, as on the validated mockup.
export const NOTIFICATION_CATEGORY_EMOJIS = {
    [NotificationCategoryEnum.MESSAGES]: '💬',
    [NotificationCategoryEnum.AGENDA]: '📅',
    [NotificationCategoryEnum.WISHLIST]: '🎁',
    [NotificationCategoryEnum.OUTINGS]: '📍',
    [NotificationCategoryEnum.GROCERIES]: '🛒',
    [NotificationCategoryEnum.NOTES]: '📝',
} as const satisfies Record<NotificationCategory, string>;
