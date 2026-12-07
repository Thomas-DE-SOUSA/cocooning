import { OUTING_LINK_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';

// An http(s) address pasted by the couple, bounded like the link of a date (R3). The API checks again, at every
// redirect, that it does not lead to the local network (decision 0069).
export const OutingWebAddressSchema = z
    .string()
    .trim()
    .max(OUTING_LINK_MAX_LENGTH)
    .pipe(z.url({ protocol: /^https?$/ }));
