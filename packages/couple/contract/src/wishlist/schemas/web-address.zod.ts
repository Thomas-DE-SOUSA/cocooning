import { WISH_LINK_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';

// An http(s) address typed or pasted by the couple, bounded like the link of a wish (R2). The API checks again,
// at every redirect, that it does not lead to the local network (decision 0061).
export const WebAddressSchema = z
    .string()
    .trim()
    .max(WISH_LINK_MAX_LENGTH)
    .pipe(z.url({ protocol: /^https?$/ }));
