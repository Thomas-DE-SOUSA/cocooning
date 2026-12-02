import { WISH_LABEL_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';

// R6: trimmed, never empty, at most WISH_LABEL_NAME_MAX_LENGTH signs; the domain checks it again.
export const WishLabelNameSchema = z
    .string()
    .trim()
    .min(1)
    .max(WISH_LABEL_NAME_MAX_LENGTH);
