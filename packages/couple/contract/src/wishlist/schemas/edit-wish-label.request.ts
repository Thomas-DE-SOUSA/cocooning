import { z } from 'zod';
import { WishLabelColorSchema } from './wish-label-color.zod';
import { WishLabelNameSchema } from './wish-label-name.zod';

// R6: one edit renames and recolours, both sent again.
export const EditWishLabelRequestSchema = z.object({
    name: WishLabelNameSchema,
    color: WishLabelColorSchema,
});

export type EditWishLabelRequest = z.infer<typeof EditWishLabelRequestSchema>;
