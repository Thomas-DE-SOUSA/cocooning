import { hasBothCoordinatesOrNeither } from '@cocooning/couple-contract/outings';
import {
    OutingPriceRangeEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    OUTING_ADDRESS_MAX_LENGTH,
    OUTING_CUISINE_MAX_LENGTH,
    OUTING_FIXED_PRICE_MAX_CENTS,
    OUTING_LINK_MAX_LENGTH,
    OUTING_NAME_MAX_LENGTH,
    OUTING_NOTE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';
import {
    euroPriceText,
    linkText,
    optionalText,
} from '../../../shared/form-fields.zod';
import type { Translator } from '../../../shared/translator';

// R1, R3 to R5 as the API checks them: a label and a name, every other detail optional (an empty input becomes null),
// the fixed price typed in euros, and « Pour nous deux » unless « Rien que pour moi » is chosen. countryCode, latitude
// and longitude are not typed: they come with a place found, the position with both coordinates or none.
export const createOutingFormSchema = (t: Translator) =>
    z
        .object({
            labelId: z
                .string({ error: t('form.label.errors.required') })
                .min(1, t('form.label.errors.required')),
            name: z
                .string()
                .trim()
                .min(1, t('form.name.errors.required'))
                .max(OUTING_NAME_MAX_LENGTH, t('form.name.errors.tooLong')),
            address: optionalText(
                OUTING_ADDRESS_MAX_LENGTH,
                t('form.address.errors.tooLong'),
            ),
            countryCode: z.string().nullable().default(null),
            latitude: z.number().nullable().default(null),
            longitude: z.number().nullable().default(null),
            priceRange: z.enum(Object.values(OutingPriceRangeEnum)).nullable(),
            fixedPrice: euroPriceText(
                OUTING_FIXED_PRICE_MAX_CENTS,
                t('form.fixedPrice.errors.invalid'),
                t('form.fixedPrice.errors.tooHigh'),
            ),
            cuisine: optionalText(
                OUTING_CUISINE_MAX_LENGTH,
                t('form.cuisine.errors.tooLong'),
            ),
            link: linkText(
                OUTING_LINK_MAX_LENGTH,
                t('form.link.errors.tooLong'),
                t('form.link.errors.invalid'),
            ),
            note: optionalText(
                OUTING_NOTE_MAX_LENGTH,
                t('form.note.errors.tooLong'),
            ),
            visibility: z
                .enum(Object.values(OutingVisibilityEnum))
                .default(OutingVisibilityEnum.SHARED),
        })
        .refine(hasBothCoordinatesOrNeither, {
            path: ['longitude'],
            error: t('form.position.errors.invalid'),
        });

export type OutingForm = z.output<ReturnType<typeof createOutingFormSchema>>;

export type OutingFormInput = z.input<
    ReturnType<typeof createOutingFormSchema>
>;
