import type {
    GroceryListResponse,
    GroceryListSummaryResponse,
} from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../models/grocery-refusal';

// The lists of the signed-in partner (R1 to R3): MINE is always their own « Chez moi », the API finds the couple.
export abstract class GroceryListsGateway {
    abstract summary(): Promise<
        Result<GroceryListSummaryResponse, GroceryRefusal>
    >;
    abstract get(
        kind: GroceryListKind,
    ): Promise<Result<GroceryListResponse, GroceryRefusal>>;
    abstract markMissing(
        kind: GroceryListKind,
        productId: string,
    ): Promise<Result<null, GroceryRefusal>>;
    abstract unmarkMissing(
        kind: GroceryListKind,
        productId: string,
    ): Promise<Result<null, GroceryRefusal>>;
}
