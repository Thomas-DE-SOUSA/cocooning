import {
    CreateGroceryAisleUseCase,
    CreateStarterGroceryAislesUseCase,
    DeleteGroceryAisleUseCase,
    RenameGroceryAisleUseCase,
    ReorderGroceryAislesUseCase,
} from '@cocooning/couple-server-business-logic/groceries';
import { groceriesUseCase } from './groceries-use-case.factory';

// The aisles of the couple and the starter set (R8, R9).
export const AISLE_USE_CASES = [
    groceriesUseCase(
        CreateGroceryAisleUseCase,
        (d) =>
            new CreateGroceryAisleUseCase(
                d.aisles,
                d.aislePreconditions,
                d.clock,
                d.live,
            ),
    ),
    groceriesUseCase(
        RenameGroceryAisleUseCase,
        (d) =>
            new RenameGroceryAisleUseCase(
                d.aisles,
                d.aislePreconditions,
                d.clock,
                d.live,
            ),
    ),
    groceriesUseCase(
        ReorderGroceryAislesUseCase,
        (d) =>
            new ReorderGroceryAislesUseCase(
                d.aisles,
                d.aislePreconditions,
                d.clock,
                d.live,
            ),
    ),
    groceriesUseCase(
        DeleteGroceryAisleUseCase,
        (d) =>
            new DeleteGroceryAisleUseCase(
                d.aisles,
                d.aislePreconditions,
                d.clock,
                d.live,
            ),
    ),
    groceriesUseCase(
        CreateStarterGroceryAislesUseCase,
        (d) =>
            new CreateStarterGroceryAislesUseCase(
                d.aisles,
                d.products,
                d.starterAisles,
                d.unitOfWork,
                d.clock,
                d.live,
            ),
    ),
];
