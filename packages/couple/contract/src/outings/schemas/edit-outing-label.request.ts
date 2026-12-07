import { z } from 'zod';
import { OutingLabelColorSchema } from './outing-label-color.zod';
import { OutingLabelNameSchema } from './outing-label-name.zod';

// R7: one edit renames and recolours, both sent again.
export const EditOutingLabelRequestSchema = z.object({
    name: OutingLabelNameSchema,
    color: OutingLabelColorSchema,
});

export type EditOutingLabelRequest = z.infer<
    typeof EditOutingLabelRequestSchema
>;
