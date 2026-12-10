import {
    GetGroceryListSummaryUseCase,
    GetGroceryListUseCase,
    MarkGroceryProductMissingUseCase,
    UnmarkGroceryProductMissingUseCase,
} from '@cocooning/couple-server-business-logic/groceries';
import { groceriesUseCase } from './groceries-use-case.factory';

// The lists and their rows « il manque » (R1 to R3).
export const LIST_USE_CASES = [
    groceriesUseCase(
        GetGroceryListUseCase,
        (d) => new GetGroceryListUseCase(d.aisles, d.products, d.missing),
    ),
    groceriesUseCase(
        GetGroceryListSummaryUseCase,
        (d) => new GetGroceryListSummaryUseCase(d.missing),
    ),
    groceriesUseCase(
        MarkGroceryProductMissingUseCase,
        (d) =>
            new MarkGroceryProductMissingUseCase(
                d.missing,
                d.productPreconditions,
                d.clock,
                d.live,
            ),
    ),
    groceriesUseCase(
        UnmarkGroceryProductMissingUseCase,
        (d) =>
            new UnmarkGroceryProductMissingUseCase(
                d.missing,
                d.productPreconditions,
                d.clock,
                d.live,
            ),
    ),
];
