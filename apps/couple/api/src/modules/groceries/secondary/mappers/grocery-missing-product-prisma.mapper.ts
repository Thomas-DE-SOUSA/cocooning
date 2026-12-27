import type { GroceryMissingProduct as GroceryMissingProductRow } from '@cocooning/couple-prisma/client';
import type {
    GroceryList,
    GroceryMissingProduct,
} from '@cocooning/couple-server-business-logic/groceries';

// R1, decision 0087: the columns that name one list, the home of one partner.
export const toGroceryListColumns = (coupleId: string, list: GroceryList) => ({
    coupleId,
    partnerId: list.partnerId,
});

export const toGroceryMissingProduct = (
    raw: GroceryMissingProductRow,
): GroceryMissingProduct => ({
    productId: raw.productId,
    markedBy: raw.markedBy,
    markedAt: raw.markedAt,
});
