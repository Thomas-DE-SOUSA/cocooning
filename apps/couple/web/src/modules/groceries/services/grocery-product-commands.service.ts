import 'server-only';
import {
    type CreateGroceryProductUseCase,
    createGroceryProductFormSchema,
    createNewGroceryProductFormSchema,
    type DeleteGroceryProductUseCase,
    type EditGroceryProductUseCase,
    type GroceryRefusal,
} from '@cocooning/couple-client-business-logic/groceries';
import type { Translator } from '@cocooning/couple-client-business-logic/shared';
import type { GroceryProductResponse } from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import { groceryListKindOf as kindOf } from '../presenters/grocery-href.presenter';
import { productIdOf, refuseInput } from './grocery-input';

type ProductResult = Promise<Result<GroceryProductResponse, GroceryRefusal>>;

// R6: a new product, missing in the list it was typed in when « Il manque » is on.
export function createGroceryProduct(
    input: unknown,
    kindInput: unknown,
    t: Translator,
    useCase: CreateGroceryProductUseCase,
): ProductResult {
    const kind = kindOf(kindInput);
    const form = createNewGroceryProductFormSchema(t).safeParse(input);
    if (kind === null || !form.success) {
        return refuseInput('Invalid grocery product form');
    }
    return useCase.execute(form.data, kind);
}

// R7: renamed or moved to another aisle.
export function editGroceryProduct(
    productIdInput: unknown,
    input: unknown,
    t: Translator,
    useCase: EditGroceryProductUseCase,
): ProductResult {
    const productId = productIdOf(productIdInput);
    const form = createGroceryProductFormSchema(t).safeParse(input);
    if (productId === null || !form.success) {
        return refuseInput('Invalid grocery product form');
    }
    return useCase.execute(productId, form.data);
}

// R7: out of the three lists, after the confirmation of the screen.
export function deleteGroceryProduct(
    productIdInput: unknown,
    useCase: DeleteGroceryProductUseCase,
): Promise<Result<null, GroceryRefusal>> {
    const productId = productIdOf(productIdInput);
    if (productId === null) return refuseInput('Invalid grocery product');
    return useCase.execute(productId);
}
