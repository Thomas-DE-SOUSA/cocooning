import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';

// One list from the browser: read again at each live signal (R10), and its products marked « Il manque » or « on l'a »
// (R2).
export abstract class GroceryListGateway {
    abstract read(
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
