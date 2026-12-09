import type { GroceryProductResponse } from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../../domain/models/grocery-refusal';
import type { GroceryProductsGateway } from '../../domain/ports/grocery-products.gateway';
import type { GroceryProductForm } from '../schemas/grocery-product-form.zod';

// R7: renamed or moved to another aisle, the name and the aisle sent together.
export class EditGroceryProductUseCase {
    constructor(
        private readonly groceryProductsGateway: GroceryProductsGateway,
    ) {}

    execute(
        productId: string,
        form: GroceryProductForm,
    ): Promise<Result<GroceryProductResponse, GroceryRefusal>> {
        return this.groceryProductsGateway.edit(productId, form);
    }
}
