import type { GroceryAisleResponse } from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../../domain/models/grocery-refusal';
import type { GroceryAislesGateway } from '../../domain/ports/grocery-aisles.gateway';
import type { GroceryAisleForm } from '../schemas/grocery-aisle-form.zod';

// R8: either partner renames an aisle.
export class RenameGroceryAisleUseCase {
    constructor(private readonly groceryAislesGateway: GroceryAislesGateway) {}

    execute(
        aisleId: string,
        form: GroceryAisleForm,
    ): Promise<Result<GroceryAisleResponse, GroceryRefusal>> {
        return this.groceryAislesGateway.rename(aisleId, form);
    }
}
