import { OutingAreaDisplayEnum } from '@cocooning/couple-client-business-logic/outings';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    LabelColorEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { flattenLocale } from '@/i18n/__tests__/flatten-locale';
import { I18N_CONFIG } from '@/i18n/config';
import { RESOURCES } from '@/i18n/resources';
import { OutingsViewEnum } from '../view-models/outings-screen.view-model';
import {
    OUTING_LABEL_DONE_KEYS,
    OUTING_LABEL_FAILURE_KEYS,
} from './outing-label-toast-keys';
import { OUTING_DONE_KEYS, OUTING_FAILURE_KEYS } from './outing-toast-keys';
import {
    OUTINGS_NAMESPACE,
    OUTINGS_SCREEN_ERROR_CODES,
} from './outings-i18n-namespace';

const PLANNED_VIEWS = [OutingsViewEnum.OURS, OutingsViewEnum.MINE];

const REQUIRED_KEYS = [
    'title',
    'views.label',
    ...Object.values(OutingsViewEnum).map((view) => `views.${view}`),
    'secret',
    ...Object.values(OutingAreaDisplayEnum).map((area) => `area.${area}`),
    ...PLANNED_VIEWS.map((view) => `list.empty.${view}`),
    'list.emptyFiltered',
    ...PLANNED_VIEWS.map((view) => `search.found.${view}`),
    ...Object.values(OutingVisibilityEnum).map((v) => `visibility.${v}`),
    ...Object.values(LabelColorEnum).map((color) => `colors.${color}`),
    ...Object.values(OUTING_DONE_KEYS),
    ...Object.values(OUTING_FAILURE_KEYS),
    ...Object.values(OUTING_LABEL_DONE_KEYS),
    ...Object.values(OUTING_LABEL_FAILURE_KEYS),
    ...[
        'created',
        'saved',
        'createFailed',
        'saveFailed',
        'photoFailed',
        'photoNotFound',
        'visibilityFailed',
        'done',
        'doneFailed',
        'memoryPhotoFailed',
    ].map((key) => `toast.${key}`),
    ...['label.errors.required', 'name.errors.required', 'name.errors.tooLong']
        .concat(['address.errors.tooLong', 'cuisine.errors.tooLong'])
        .concat(['fixedPrice.errors.invalid', 'fixedPrice.errors.tooHigh'])
        .concat(['link.errors.invalid', 'link.errors.tooLong'])
        .concat(['note.errors.tooLong', 'position.errors.invalid'])
        .concat(['day.errors.required', 'day.errors.invalid'])
        .concat(['labelName.errors.required', 'labelName.errors.tooLong'])
        .concat(['labelColor.errors.required'])
        .map((key) => `form.${key}`),
    'photo.errors.empty',
    'photo.errors.tooHeavy',
    'labelSheet.inUse_one',
    'labelSheet.inUse_other',
    'unavailable.title',
    'unavailable.refresh',
    ...[...OUTINGS_SCREEN_ERROR_CODES, ...Object.values(ApiErrorCodeEnum)].map(
        (code) => `apiErrors.${code}`,
    ),
];

describe('Feature: messages of the Dates screens (decision 0037)', () => {
    it.each(I18N_CONFIG.supportedLocales)(
        'has every key of the screens, the forms and the server errors in %s',
        (locale) => {
            const keys = flattenLocale(
                RESOURCES[locale][OUTINGS_NAMESPACE],
            ).map(({ key }) => key);

            expect(REQUIRED_KEYS.filter((key) => !keys.includes(key))).toEqual(
                [],
            );
        },
    );
});
