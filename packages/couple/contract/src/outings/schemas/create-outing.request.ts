import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';
import {
    hasBothCoordinatesOrNeither,
    OutingDetailsSchema,
    POSITION_ISSUE,
} from './outing-details.zod';

// R1: « Pour nous deux » or « Rien que pour moi », chosen at creation.
export const CreateOutingRequestSchema = OutingDetailsSchema.extend({
    visibility: z.enum(Object.values(OutingVisibilityEnum)),
}).refine(hasBothCoordinatesOrNeither, POSITION_ISSUE);

export type CreateOutingRequest = z.infer<typeof CreateOutingRequestSchema>;
