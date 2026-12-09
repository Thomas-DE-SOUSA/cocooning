import { GroceryListFilterEnum } from '@cocooning/couple-client-business-logic/groceries';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { flattenLocale } from '@/i18n/__tests__/flatten-locale';
import { I18N_CONFIG } from '@/i18n/config';
import { RESOURCES } from '@/i18n/resources';
import {
    GROCERIES_NAMESPACE,
    GROCERIES_SCREEN_ERROR_CODES,
} from './groceries-i18n-namespace';
import { GROCERY_FAILURE_KEYS } from './grocery-toast-keys';

// The messages of the client form schemas (decision 0031).
const FORM_KEYS = [
    'form.productName.errors.required',
    'form.productName.errors.tooLong',
    'form.aisle.errors.required',
    'form.aisleName.errors.required',
    'form.aisleName.errors.tooLong',
];

const KINDS = Object.values(GroceryListKindEnum);

const REQUIRED_KEYS = [
    ...FORM_KEYS,
    ...KINDS.flatMap((kind) =>
        ['emoji', 'name', 'badge'].map((key) => `summary.${kind}.${key}`),
    ),
    ...KINDS.map((kind) => `newProduct.missing.${kind}`),
    ...Object.values(GroceryListFilterEnum).map((f) => `list.filter.${f}`),
    ...Object.values(GROCERY_FAILURE_KEYS),
    ...[
        ...GROCERIES_SCREEN_ERROR_CODES,
        ...Object.values(ApiErrorCodeEnum),
    ].map((code) => `apiErrors.${code}`),
];

describe('Feature: messages of the grocery screens (decision 0037)', () => {
    it.each(I18N_CONFIG.supportedLocales)(
        'has every key of the lists, the forms and the server errors in %s',
        (locale) => {
            const keys = flattenLocale(
                RESOURCES[locale][GROCERIES_NAMESPACE],
            ).map(({ key }) => key);

            expect(REQUIRED_KEYS.filter((key) => !keys.includes(key))).toEqual(
                [],
            );
        },
    );
});
