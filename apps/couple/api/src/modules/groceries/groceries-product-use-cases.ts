import {
    CreateGroceryProductUseCase,
    DeleteGroceryProductUseCase,
    EditGroceryProductUseCase,
} from '@cocooning/couple-server-business-logic/groceries';
import { groceriesUseCase } from './groceries-use-case.factory';

// The products of the couple (R5 to R7).
export const PRODUCT_USE_CASES = [
    groceriesUseCase(
        CreateGroceryProductUseCase,
        (d) =>
            new CreateGroceryProductUseCase(
                d.products,
                d.missing,
                d.aislePreconditions,
                d.productPreconditions,
                d.unitOfWork,
                d.clock,
                d.live,
            ),
    ),
    groceriesUseCase(
        EditGroceryProductUseCase,
        (d) =>
            new EditGroceryProductUseCase(
                d.products,
                d.aislePreconditions,
                d.productPreconditions,
                d.clock,
                d.live,
            ),
    ),
    groceriesUseCase(
        DeleteGroceryProductUseCase,
        (d) =>
            new DeleteGroceryProductUseCase(
                d.products,
                d.missing,
                d.productPreconditions,
                d.unitOfWork,
                d.clock,
                d.live,
            ),
    ),
];
