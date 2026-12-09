import type { GroceryAisleResponse } from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../../domain/models/grocery-refusal';
import type { GroceryAislesGateway } from '../../domain/ports/grocery-aisles.gateway';
import type { GroceryAisleForm } from '../schemas/grocery-aisle-form.zod';

// R8: a new aisle, placed last; past GROCERY_AISLE_MAX_COUNT, CONFLICT (GROCERY_AISLE_LIMIT_REACHED).
export class CreateGroceryAisleUseCase {
    constructor(private readonly groceryAislesGateway: GroceryAislesGateway) {}

    execute(
        form: GroceryAisleForm,
    ): Promise<Result<GroceryAisleResponse, GroceryRefusal>> {
        return this.groceryAislesGateway.create(form);
    }
}
