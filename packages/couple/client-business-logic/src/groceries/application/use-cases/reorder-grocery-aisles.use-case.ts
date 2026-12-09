import type { GroceryAisleListResponse } from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../../domain/models/grocery-refusal';
import type { GroceryAislesGateway } from '../../domain/ports/grocery-aisles.gateway';

// R8: every aisle of the couple once, in the new order (moveGroceryAisle); one missing is GROCERY_AISLE_ORDER_INVALID.
export class ReorderGroceryAislesUseCase {
    constructor(private readonly groceryAislesGateway: GroceryAislesGateway) {}

    execute(
        aisleIds: ReadonlyArray<string>,
    ): Promise<Result<GroceryAisleListResponse, GroceryRefusal>> {
        return this.groceryAislesGateway.reorder({ aisleIds: [...aisleIds] });
    }
}
