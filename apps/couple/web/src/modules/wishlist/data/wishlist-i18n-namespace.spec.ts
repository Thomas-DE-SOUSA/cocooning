import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { flattenLocale } from '@/i18n/__tests__/flatten-locale';
import { I18N_CONFIG } from '@/i18n/config';
import { RESOURCES } from '@/i18n/resources';
import {
    WISHLIST_NAMESPACE,
    WISHLIST_SCREEN_ERROR_CODES,
} from './wishlist-i18n-namespace';

const REQUIRED_KEYS = [
    'title',
    ...['label', 'MINE', 'PARTNER', 'GIFTS', 'giftsCount'].map(
        (key) => `views.${key}`,
    ),
    'filter.label',
    'filter.all',
    ...['HIGH', 'MEDIUM', 'LOW'].map((level) => `levels.${level}`),
    'grid.empty.MINE',
    'grid.empty.PARTNER',
    'grid.emptyFiltered',
    'card.setAside',
    'card.claimedByMe',
    ...[
        'toBuy_one',
        'toBuy_other',
        'bought_one',
        'bought_other',
        'secret',
        'empty',
        'seeOnSite',
        'purchased',
        'setAside',
    ].map((key) => `gifts.${key}`),
    'unavailable.title',
    'unavailable.refresh',
    ...[...WISHLIST_SCREEN_ERROR_CODES, ...Object.values(ApiErrorCodeEnum)].map(
        (code) => `apiErrors.${code}`,
    ),
];

describe('Feature: messages of the wishlist screens (decision 0037)', () => {
    it.each(I18N_CONFIG.supportedLocales)(
        'has every key of the screens and of the server errors in %s',
        (locale) => {
            const keys = flattenLocale(
                RESOURCES[locale][WISHLIST_NAMESPACE],
            ).map(({ key }) => key);

            expect(REQUIRED_KEYS.filter((key) => !keys.includes(key))).toEqual(
                [],
            );
        },
    );
});
