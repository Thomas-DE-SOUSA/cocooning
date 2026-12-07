import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import {
    WISH_DETAIL_MAX_LENGTH,
    WISH_LINK_MAX_LENGTH,
    WISH_NOTE_MAX_LENGTH,
    WISH_PRICE_MAX_CENTS,
    WISH_TITLE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';
import {
    euroPriceText,
    linkText,
    optionalText,
} from '../../../shared/form-fields.zod';
import type { Translator } from '../../../shared/translator';

// R2, R4, R6 as the API checks them: a title, every other detail optional (an empty input becomes null), the price
// typed in euros, a desire level « Très envie » unless chosen, and the label of R6 or none.
export const createWishFormSchema = (t: Translator) =>
    z.object({
        title: z
            .string()
            .trim()
            .min(1, t('form.title.errors.required'))
            .max(WISH_TITLE_MAX_LENGTH, t('form.title.errors.tooLong')),
        price: euroPriceText(
            WISH_PRICE_MAX_CENTS,
            t('form.price.errors.invalid'),
            t('form.price.errors.tooHigh'),
        ),
        size: optionalText(
            WISH_DETAIL_MAX_LENGTH,
            t('form.size.errors.tooLong'),
        ),
        shoeSize: optionalText(
            WISH_DETAIL_MAX_LENGTH,
            t('form.shoeSize.errors.tooLong'),
        ),
        color: optionalText(
            WISH_DETAIL_MAX_LENGTH,
            t('form.color.errors.tooLong'),
        ),
        link: linkText(
            WISH_LINK_MAX_LENGTH,
            t('form.link.errors.tooLong'),
            t('form.link.errors.invalid'),
        ),
        note: optionalText(WISH_NOTE_MAX_LENGTH, t('form.note.errors.tooLong')),
        desireLevel: z
            .enum(Object.values(WishDesireLevelEnum), {
                error: t('form.desireLevel.errors.required'),
            })
            .default(WishDesireLevelEnum.MEDIUM),
        labelId: z.string().nullable(),
    });

export type WishForm = z.output<ReturnType<typeof createWishFormSchema>>;

export type WishFormInput = z.input<ReturnType<typeof createWishFormSchema>>;
