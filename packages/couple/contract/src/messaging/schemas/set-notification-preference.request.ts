import { z } from 'zod';

// R18: switched on or off, for the account of the partner who sends it.
export const SetNotificationPreferenceRequestSchema = z.object({
    enabled: z.boolean(),
});

export type SetNotificationPreferenceRequest = z.infer<
    typeof SetNotificationPreferenceRequestSchema
>;
