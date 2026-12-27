import type { GroceryListSummaryResponse } from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../../domain/models/grocery-refusal';
import type { GroceryListsGateway } from '../../domain/ports/grocery-lists.gateway';

// The two cards of the tab: my « Chez moi » then « Chez mon âme sœur », each with « N à acheter ».
export class GetGroceryListSummaryUseCase {
    constructor(private readonly groceryListsGateway: GroceryListsGateway) {}

    execute(): Promise<Result<GroceryListSummaryResponse, GroceryRefusal>> {
        return this.groceryListsGateway.summary();
    }
}
