import { NotificationCategoryEnum } from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';

// R18: the category a partner switches, in the path.
export const NotificationPreferenceParamsRequestSchema = z.object({
    category: z.enum(Object.values(NotificationCategoryEnum)),
});

export type NotificationPreferenceParamsRequest = z.infer<
    typeof NotificationPreferenceParamsRequestSchema
>;
