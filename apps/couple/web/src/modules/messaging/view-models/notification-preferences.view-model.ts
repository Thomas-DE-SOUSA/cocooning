import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { NotificationCategory } from '@cocooning/couple-shared-kernel/enums';

export const NotificationPreferencesCardStepEnum = {
    LIST: 'LIST',
    UNAVAILABLE: 'UNAVAILABLE',
} as const;

// R18: one row of the card, its emoji, and whether the category is on for all of my phones.
export type NotificationPreferenceRow = {
    readonly category: NotificationCategory;
    readonly emoji: string;
    readonly enabled: boolean;
};

// A row as the screen shows it: switched at once, while the API answers (one switch at a time per category).
export type NotificationPreferenceSwitch = NotificationPreferenceRow & {
    readonly isPending: boolean;
};

// The card « Me prévenir quand ton âme sœur… » of the "Nous" page: the six rows, or why they could not be read.
export type NotificationPreferencesCardViewModel =
    | {
          readonly step: typeof NotificationPreferencesCardStepEnum.LIST;
          readonly rows: readonly NotificationPreferenceRow[];
      }
    | {
          readonly step: typeof NotificationPreferencesCardStepEnum.UNAVAILABLE;
          readonly error: ApiError;
      };
