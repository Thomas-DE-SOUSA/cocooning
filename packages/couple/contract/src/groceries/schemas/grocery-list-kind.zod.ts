import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';

// R1, decision 0087: MINE names the home of who asks, PARTNER the home of the other partner.
export const GroceryListKindSchema = z.enum(Object.values(GroceryListKindEnum));
