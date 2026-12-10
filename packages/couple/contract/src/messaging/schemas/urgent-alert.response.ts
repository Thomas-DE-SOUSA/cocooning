import { z } from 'zod';

// R19: how many phones of the partner the push service accepted the urgent alert for; 0 when none is subscribed.
export const UrgentAlertResponseSchema = z.object({
    deliveredCount: z.number().int().nonnegative(),
});

export type UrgentAlertResponse = z.infer<typeof UrgentAlertResponseSchema>;
