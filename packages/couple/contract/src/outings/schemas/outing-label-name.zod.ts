import { OUTING_LABEL_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';

// R7: trimmed, never empty, at most OUTING_LABEL_NAME_MAX_LENGTH signs; the domain checks it again.
export const OutingLabelNameSchema = z
    .string()
    .trim()
    .min(1)
    .max(OUTING_LABEL_NAME_MAX_LENGTH);
