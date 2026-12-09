import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../../domain/models/grocery-refusal';
import type { GroceryListsGateway } from '../../domain/ports/grocery-lists.gateway';

// R2: « on l'a », the product is struck through and stays in the list; idempotent.
export class UnmarkGroceryProductMissingUseCase {
    constructor(private readonly groceryListsGateway: GroceryListsGateway) {}

    execute(
        kind: GroceryListKind,
        productId: string,
    ): Promise<Result<null, GroceryRefusal>> {
        return this.groceryListsGateway.unmarkMissing(kind, productId);
    }
}
