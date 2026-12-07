import {
    LabelColorEnum,
    OutingLabelKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';

// The body of every date label action that returns one: the OutingLabelView of the use cases.
export const OutingLabelResponseSchema = z.object({
    outingLabelId: z.string(),
    name: z.string(),
    color: z.enum(Object.values(LabelColorEnum)),
    kind: z.enum(Object.values(OutingLabelKindEnum)),
    updatedAt: z.string(),
});

export type OutingLabelResponse = z.infer<typeof OutingLabelResponseSchema>;

// The live labels of the couple, in creation order.
export const OutingLabelListResponseSchema = z.object({
    items: z.array(OutingLabelResponseSchema),
});

export type OutingLabelListResponse = z.infer<
    typeof OutingLabelListResponseSchema
>;
