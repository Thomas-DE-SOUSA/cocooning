import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../../domain/models/grocery-refusal';
import type { GroceryAislesGateway } from '../../domain/ports/grocery-aisles.gateway';

// R8: an empty aisle only; one with products is CONFLICT (GROCERY_AISLE_NOT_EMPTY), its count read by
// remainingGroceryProductCountOf.
export class DeleteGroceryAisleUseCase {
    constructor(private readonly groceryAislesGateway: GroceryAislesGateway) {}

    execute(aisleId: string): Promise<Result<null, GroceryRefusal>> {
        return this.groceryAislesGateway.delete(aisleId);
    }
}
