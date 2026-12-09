import 'server-only';
import type {
    GetGroceryListUseCase,
    GroceryRefusal,
    MarkGroceryProductMissingUseCase,
    UnmarkGroceryProductMissingUseCase,
} from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import { groceryListKindOf as kindOf } from '../presenters/grocery-href.presenter';
import { productIdOf, refuseInput } from './grocery-input';

// R10: the list read again in the browser at each live signal and after each command.
export function readGroceryList(
    kindInput: unknown,
    useCase: GetGroceryListUseCase,
): Promise<Result<GroceryListResponse, GroceryRefusal>> {
    const kind = kindOf(kindInput);
    if (kind === null) return refuseInput('Invalid grocery list');
    return useCase.execute(kind);
}

// R2: « Il manque » or « on l'a » in one list; both idempotent.
export function toggleGroceryProduct(
    kindInput: unknown,
    productIdInput: unknown,
    useCase:
        MarkGroceryProductMissingUseCase | UnmarkGroceryProductMissingUseCase,
): Promise<Result<null, GroceryRefusal>> {
    const kind = kindOf(kindInput);
    const productId = productIdOf(productIdInput);
    if (kind === null || productId === null) {
        return refuseInput('Invalid grocery product');
    }
    return useCase.execute(kind, productId);
}
