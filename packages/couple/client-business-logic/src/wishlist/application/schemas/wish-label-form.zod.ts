import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { WISH_LABEL_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';
import type { Translator } from '../../../shared/translator';

// R6, as the API checks it: a trimmed name of 1 to WISH_LABEL_NAME_MAX_LENGTH signs and a colour of the palette.
export const createWishLabelFormSchema = (t: Translator) =>
    z.object({
        name: z
            .string()
            .trim()
            .min(1, t('form.labelName.errors.required'))
            .max(
                WISH_LABEL_NAME_MAX_LENGTH,
                t('form.labelName.errors.tooLong'),
            ),
        color: z.enum(Object.values(LabelColorEnum), {
            error: t('form.labelColor.errors.required'),
        }),
    });

export type WishLabelForm = z.output<
    ReturnType<typeof createWishLabelFormSchema>
>;

export type WishLabelFormInput = z.input<
    ReturnType<typeof createWishLabelFormSchema>
>;
