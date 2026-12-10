import { NotificationCategoryEnum } from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';

// R18: the six categories of the reader, in the order of « Nous », each switched on or off.
export const NotificationPreferencesResponseSchema = z.object({
    items: z.array(
        z.object({
            category: z.enum(Object.values(NotificationCategoryEnum)),
            enabled: z.boolean(),
        }),
    ),
});

export type NotificationPreferencesResponse = z.infer<
    typeof NotificationPreferencesResponseSchema
>;
