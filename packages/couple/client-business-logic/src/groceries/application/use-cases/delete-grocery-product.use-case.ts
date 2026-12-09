import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../../domain/models/grocery-refusal';
import type { GroceryProductsGateway } from '../../domain/ports/grocery-products.gateway';

// R7: after the screen's confirmation, the product leaves the three lists.
export class DeleteGroceryProductUseCase {
    constructor(
        private readonly groceryProductsGateway: GroceryProductsGateway,
    ) {}

    execute(productId: string): Promise<Result<null, GroceryRefusal>> {
        return this.groceryProductsGateway.delete(productId);
    }
}
