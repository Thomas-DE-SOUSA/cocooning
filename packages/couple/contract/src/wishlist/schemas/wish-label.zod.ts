import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';

// The body of every wish label action that returns one: the WishLabelView of the use cases.
export const WishLabelResponseSchema = z.object({
    wishLabelId: z.string(),
    name: z.string(),
    color: z.enum(Object.values(LabelColorEnum)),
    updatedAt: z.string(),
});

export type WishLabelResponse = z.infer<typeof WishLabelResponseSchema>;

// The live labels of the couple, in creation order.
export const WishLabelListResponseSchema = z.object({
    items: z.array(WishLabelResponseSchema),
});

export type WishLabelListResponse = z.infer<typeof WishLabelListResponseSchema>;
