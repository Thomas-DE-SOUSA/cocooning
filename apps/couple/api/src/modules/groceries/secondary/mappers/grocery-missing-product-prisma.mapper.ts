import type { GroceryMissingProduct as GroceryMissingProductRow } from '@cocooning/couple-prisma/client';
import type {
    GroceryList,
    GroceryMissingProduct,
} from '@cocooning/couple-server-business-logic/groceries';

// R1: the columns that name one list; partner_id is NULL for HOME, the partner of a MINE otherwise.
export const toGroceryListColumns = (coupleId: string, list: GroceryList) => ({
    coupleId,
    listKind: list.kind,
    partnerId: list.partnerId,
});

export const toGroceryMissingProduct = (
    raw: GroceryMissingProductRow,
): GroceryMissingProduct => ({
    productId: raw.productId,
    markedBy: raw.markedBy,
    markedAt: raw.markedAt,
});
