import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../../domain/models/grocery-refusal';
import type { GroceryListsGateway } from '../../domain/ports/grocery-lists.gateway';

// R3: one list by aisle; read again at each live signal and after each reconnection (R10).
export class GetGroceryListUseCase {
    constructor(private readonly groceryListsGateway: GroceryListsGateway) {}

    execute(
        kind: GroceryListKind,
    ): Promise<Result<GroceryListResponse, GroceryRefusal>> {
        return this.groceryListsGateway.get(kind);
    }
}
