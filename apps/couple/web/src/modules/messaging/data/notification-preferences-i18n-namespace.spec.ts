import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { NotificationCategoryEnum } from '@cocooning/couple-shared-kernel/enums';
import { flattenLocale } from '@/i18n/__tests__/flatten-locale';
import { I18N_CONFIG } from '@/i18n/config';
import { RESOURCES } from '@/i18n/resources';
import {
    NOTIFICATION_PREFERENCES_ERROR_CODES,
    NOTIFICATION_PREFERENCES_NAMESPACE,
} from './notification-preferences-i18n-namespace';

const REQUIRED_KEYS = [
    'card.title',
    'card.subtitle',
    'card.footer',
    ...Object.values(NotificationCategoryEnum).flatMap((category) => [
        `category.${category}.name`,
        `category.${category}.hint`,
    ]),
    'toast.failed',
    'unavailable.title',
    'unavailable.refresh',
    ...[
        ...NOTIFICATION_PREFERENCES_ERROR_CODES,
        ...Object.values(ApiErrorCodeEnum),
    ].map((code) => `apiErrors.${code}`),
];

describe('Feature: messages of the notification categories (R18, decision 0037)', () => {
    it.each(I18N_CONFIG.supportedLocales)(
        'has every row, the card and the server errors in %s',
        (locale) => {
            const keys = flattenLocale(
                RESOURCES[locale][NOTIFICATION_PREFERENCES_NAMESPACE],
            ).map(({ key }) => key);

            expect(REQUIRED_KEYS.filter((key) => !keys.includes(key))).toEqual(
                [],
            );
        },
    );
});
