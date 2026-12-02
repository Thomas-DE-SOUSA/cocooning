import { z } from 'zod';
import { WishLabelColorSchema } from './wish-label-color.zod';
import { WishLabelNameSchema } from './wish-label-name.zod';

export const CreateWishLabelRequestSchema = z.object({
    name: WishLabelNameSchema,
    color: WishLabelColorSchema,
});

export type CreateWishLabelRequest = z.infer<
    typeof CreateWishLabelRequestSchema
>;
