import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';

// R7: one of the eight tints of the agenda's labels (decision 0068).
export const OutingLabelColorSchema = z.enum(Object.values(LabelColorEnum));
