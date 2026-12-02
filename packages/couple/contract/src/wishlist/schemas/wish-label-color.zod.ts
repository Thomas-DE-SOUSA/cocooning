import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';

// R6: one of the eight tints of the agenda's labels (decision 0061).
export const WishLabelColorSchema = z.enum(Object.values(LabelColorEnum));
