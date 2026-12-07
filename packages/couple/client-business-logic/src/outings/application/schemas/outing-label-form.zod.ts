import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { OUTING_LABEL_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';
import type { Translator } from '../../../shared/translator';

// R7, as the API checks it: a trimmed name of 1 to OUTING_LABEL_NAME_MAX_LENGTH signs and a colour of the palette.
export const createOutingLabelFormSchema = (t: Translator) =>
    z.object({
        name: z
            .string()
            .trim()
            .min(1, t('form.labelName.errors.required'))
            .max(
                OUTING_LABEL_NAME_MAX_LENGTH,
                t('form.labelName.errors.tooLong'),
            ),
        color: z.enum(Object.values(LabelColorEnum), {
            error: t('form.labelColor.errors.required'),
        }),
    });

export type OutingLabelForm = z.output<
    ReturnType<typeof createOutingLabelFormSchema>
>;

export type OutingLabelFormInput = z.input<
    ReturnType<typeof createOutingLabelFormSchema>
>;
