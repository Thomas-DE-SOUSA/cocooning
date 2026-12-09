import type { GroceryProductResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../../domain/models/grocery-refusal';
import type { GroceryProductsGateway } from '../../domain/ports/grocery-products.gateway';
import type { NewGroceryProductForm } from '../schemas/new-grocery-product-form.zod';

// R6: a new product in its aisle, missing in the list it was typed in when « Il manque » is on. A name already taken
// comes back as CONFLICT (GROCERY_PRODUCT_NAME_TAKEN), its product read by takenGroceryProductIdOf.
export class CreateGroceryProductUseCase {
    constructor(
        private readonly groceryProductsGateway: GroceryProductsGateway,
    ) {}

    execute(
        form: NewGroceryProductForm,
        kind: GroceryListKind,
    ): Promise<Result<GroceryProductResponse, GroceryRefusal>> {
        return this.groceryProductsGateway.create({
            name: form.name,
            aisleId: form.aisleId,
            missingIn: form.missing ? kind : null,
        });
    }
}
