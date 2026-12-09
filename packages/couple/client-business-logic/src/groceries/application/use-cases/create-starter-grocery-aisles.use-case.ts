import type { GroceryAisleListResponse } from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../../domain/models/grocery-refusal';
import type { GroceryAislesGateway } from '../../domain/ports/grocery-aisles.gateway';

// R9: the starter aisles and products for a couple without any aisle; the aisles of the couple either way.
export class CreateStarterGroceryAislesUseCase {
    constructor(private readonly groceryAislesGateway: GroceryAislesGateway) {}

    execute(): Promise<Result<GroceryAisleListResponse, GroceryRefusal>> {
        return this.groceryAislesGateway.createStarter();
    }
}
