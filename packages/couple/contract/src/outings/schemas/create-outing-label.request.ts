import { z } from 'zod';
import { OutingLabelColorSchema } from './outing-label-color.zod';
import { OutingLabelNameSchema } from './outing-label-name.zod';

export const CreateOutingLabelRequestSchema = z.object({
    name: OutingLabelNameSchema,
    color: OutingLabelColorSchema,
});

export type CreateOutingLabelRequest = z.infer<
    typeof CreateOutingLabelRequestSchema
>;
