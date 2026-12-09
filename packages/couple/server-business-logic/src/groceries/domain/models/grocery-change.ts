import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { GroceryList } from '../value-objects/grocery-list.vo';

// R10, decision 0078: what the live signal tells the phones after a write. `list` null: an aisle or a product common
// to the couple changed, every list is told. Identifiers only, never a name (core.md rule 33).
export type GroceryChange = {
    readonly coupleId: string;
    readonly list: GroceryList | null;
    readonly productId: string | null;
    readonly actorId: string;
};

export const changeOfList = (
    context: ExecutionContext,
    list: GroceryList,
    productId: string,
): GroceryChange => ({
    coupleId: context.coupleId,
    list,
    productId,
    actorId: context.userId,
});

export const changeOfEveryList = (
    context: ExecutionContext,
    productId: string | null,
): GroceryChange => ({
    coupleId: context.coupleId,
    list: null,
    productId,
    actorId: context.userId,
});
