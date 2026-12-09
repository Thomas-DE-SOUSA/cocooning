import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../../domain/models/grocery-refusal';
import type { GroceryListsGateway } from '../../domain/ports/grocery-lists.gateway';

// R2, R6: « Il manque », idempotent; the last gesture of the two partners wins.
export class MarkGroceryProductMissingUseCase {
    constructor(private readonly groceryListsGateway: GroceryListsGateway) {}

    execute(
        kind: GroceryListKind,
        productId: string,
    ): Promise<Result<null, GroceryRefusal>> {
        return this.groceryListsGateway.markMissing(kind, productId);
    }
}
