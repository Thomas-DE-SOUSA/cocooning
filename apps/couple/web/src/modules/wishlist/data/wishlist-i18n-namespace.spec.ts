import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { flattenLocale } from '@/i18n/__tests__/flatten-locale';
import { I18N_CONFIG } from '@/i18n/config';
import { RESOURCES } from '@/i18n/resources';
import {
    GIFT_IDEA_DONE_KEYS,
    GIFT_IDEA_FAILURE_KEYS,
} from './gift-idea-toast-keys';
import { SHEET_KEYS } from './sheet-keys';
import { WISH_DONE_KEYS, WISH_FAILURE_KEYS } from './wish-toast-keys';
import {
    WISHLIST_NAMESPACE,
    WISHLIST_SCREEN_ERROR_CODES,
} from './wishlist-i18n-namespace';

const REQUIRED_KEYS = [
    'title',
    ...['label', 'MINE', 'PARTNER', 'IDEAS', 'GIFTS', 'giftsCount'].map(
        (key) => `views.${key}`,
    ),
    'filter.label',
    'filter.all',
    ...['HIGH', 'MEDIUM', 'LOW'].map((level) => `levels.${level}`),
    'grid.empty.MINE',
    'grid.empty.PARTNER',
    'grid.emptyFiltered',
    ...['secret', 'empty', 'planned'].map((key) => `ideas.${key}`),
    ...['HIGH', 'MEDIUM', 'LOW'].map((level) => `ideas.levels.${level}`),
    ...['secret', 'plan', 'unplan', 'pending'].map(
        (key) => `ideas.detail.${key}`,
    ),
    'ideas.deletion.description',
    'ideas.add',
    ...Object.values(SHEET_KEYS).flatMap((keys) =>
        Object.entries(keys)
            .filter(([name]) => name !== 'levels')
            .map(([, key]) => key),
    ),
    ...Object.values(GIFT_IDEA_DONE_KEYS),
    ...Object.values(GIFT_IDEA_FAILURE_KEYS),
    'card.setAside',
    'card.claimedByMe',
    ...[
        'toBuy_one',
        'toBuy_other',
        'bought_one',
        'bought_other',
        'secret',
        'fromList',
        'fromIdeas',
        'empty',
        'seeOnSite',
        'purchased',
        'setAside',
    ].map((key) => `gifts.${key}`),
    ...['SHOE_SIZE', 'SIZE', 'COLOR', 'none'].map(
        (key) => `detail.specs.${key}`,
    ),
    ...[
        'seeOnSite',
        'claim',
        'claiming',
        'claimHint',
        'claimedHint',
        'unclaim',
        'unclaiming',
        'setAsideByPartner',
    ].map((key) => `detail.${key}`),
    ...Object.values(WISH_DONE_KEYS),
    ...Object.values(WISH_FAILURE_KEYS),
    'add.label',
    ...[
        'createTitle',
        'editTitle',
        'description',
        'cancel',
        'create',
        'creating',
        'save',
        'saving',
    ].map((key) => `sheet.${key}`),
    ...['add', 'hint', 'preview', 'fromLink', 'change', 'remove'].map(
        (key) => `photo.${key}`,
    ),
    'photo.errors.empty',
    'photo.errors.tooHeavy',
    ...['label', 'filling', 'needLink', 'nothing', 'failed'].map(
        (key) => `fill.${key}`,
    ),
    ...[
        'link.label',
        'link.errors.invalid',
        'link.errors.tooLong',
        'title.label',
        'title.errors.required',
        'title.errors.tooLong',
        'price.label',
        'price.placeholder',
        'price.errors.invalid',
        'price.errors.tooHigh',
        'size.label',
        'size.placeholder',
        'size.errors.tooLong',
        'shoeSize.label',
        'shoeSize.errors.tooLong',
        'color.label',
        'color.errors.tooLong',
        'note.label',
        'note.errors.tooLong',
        'desireLevel.legend',
        'desireLevel.errors.required',
        'label.legend',
        'label.new',
        'labelName.label',
        'labelName.errors.required',
        'labelName.errors.tooLong',
        'labelColor.label',
        'labelColor.errors.required',
    ].map((key) => `form.${key}`),
    ...['title', 'description', 'create', 'creating', 'sharedHint'].map(
        (key) => `labelSheet.${key}`,
    ),
    ...Object.values(LabelColorEnum).map((color) => `colors.${color}`),
    ...[
        'label',
        'description',
        'setAside',
        'setAsideHint',
        'restore',
        'restoreHint',
        'edit',
        'delete',
    ].map((key) => `actions.${key}`),
    ...['title', 'description', 'confirm', 'deleting', 'keep'].map(
        (key) => `deletion.${key}`,
    ),
    ...[
        'created',
        'saved',
        'createFailed',
        'saveFailed',
        'photoFailed',
        'photoNotFound',
        'labelCreated',
        'labelCreateFailed',
    ].map((key) => `toast.${key}`),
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
