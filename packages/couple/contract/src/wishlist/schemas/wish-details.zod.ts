import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import {
    WISH_DETAIL_MAX_LENGTH,
    WISH_LINK_MAX_LENGTH,
    WISH_NOTE_MAX_LENGTH,
    WISH_PRICE_MAX_CENTS,
    WISH_TITLE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';

const ShortDetailSchema = z
    .string()
    .trim()
    .max(WISH_DETAIL_MAX_LENGTH)
    .nullable();

// The details typed in the wish form, sent whole at creation and at each edit (R2, R4, R6).
// The domain checks them again, that the link is an http(s) address and that the label is the couple's.
export const WishDetailsSchema = z.object({
    title: z.string().trim().min(1).max(WISH_TITLE_MAX_LENGTH),
    priceCents: z.int().min(0).max(WISH_PRICE_MAX_CENTS).nullable(),
    size: ShortDetailSchema,
    shoeSize: ShortDetailSchema,
    color: ShortDetailSchema,
    link: z.string().trim().max(WISH_LINK_MAX_LENGTH).nullable(),
    note: z.string().trim().max(WISH_NOTE_MAX_LENGTH).nullable(),
    desireLevel: z.enum(Object.values(WishDesireLevelEnum)),
    labelId: z.uuid().nullable(),
});
