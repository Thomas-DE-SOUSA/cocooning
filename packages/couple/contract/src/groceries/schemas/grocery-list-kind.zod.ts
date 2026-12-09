import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';

// R1: « Chez nous » or my « Chez moi »; MINE always names the list of who asks.
export const GroceryListKindSchema = z.enum(Object.values(GroceryListKindEnum));
