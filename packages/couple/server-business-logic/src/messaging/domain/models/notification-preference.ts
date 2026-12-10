import {
    type NotificationCategory,
    NotificationCategoryEnum,
} from '@cocooning/couple-shared-kernel/enums';

// R18: a partner's setting of one category, for their account: every phone of theirs, the other partner never told.
export type NotificationPreference = {
    readonly coupleId: string;
    readonly partnerId: string;
    readonly category: NotificationCategory;
    readonly enabled: boolean;
};

export type NotificationCategorySetting = {
    readonly category: NotificationCategory;
    readonly enabled: boolean;
};

// R18: the six categories in the order of « Nous »; a category never set is switched on.
export function notificationSettingsOf(
    stored: ReadonlyArray<NotificationPreference>,
): ReadonlyArray<NotificationCategorySetting> {
    return Object.values(NotificationCategoryEnum).map((category) => ({
        category,
        enabled: stored.find((p) => p.category === category)?.enabled ?? true,
    }));
}
